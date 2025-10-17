// URL da API: verifique se a API está rodando em http://localhost:3000
const apiUrl = "http://localhost:3000/items";

/* DOM */
const form = document.getElementById('item-form');
const input = document.getElementById('item-name');
const btnSave = document.getElementById('btn-save');
const btnCancel = document.getElementById('btn-cancel');
const itemList = document.getElementById('item-list');

const confirmModal = document.getElementById('confirmModal');
const confirmYes = document.getElementById('confirmYes');
const confirmNo = document.getElementById('confirmNo');

let editingId = null;
let pendingDeleteId = null;

/* Inicial */
document.addEventListener('DOMContentLoaded', () => loadItems());

/* Submit => adicionar ou atualizar */
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = input.value.trim();
  if (!name) { return; }

  if (editingId) {
    await updateItem(editingId, name);
  } else {
    await createItem(name);
  }

  resetForm();
  await loadItems();
});

/* Cancelar edição */
btnCancel.addEventListener('click', () => {
  resetForm();
});

/* Funções API */
async function loadItems() {
  try {
    const res = await fetch(API);
    if (!res.ok) throw new Error('Falha ao buscar itens: ' + res.status);
    const items = await res.json();
    renderList(items);
  } catch (err) {
    console.error(err);
    // opcional: mostrar mensagem de erro
  }
}

async function createItem(name) {
  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type':'application/json' },
      body: JSON.stringify({ name })
    });
    if (!res.ok) throw new Error('Erro ao criar item: ' + res.status);
    return await res.json();
  } catch (err) {
    console.error(err);
  }
}

async function updateItem(id, name) {
  try {
    const res = await fetch(`${API}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type':'application/json' },
      body: JSON.stringify({ name })
    });
    if (!res.ok) throw new Error('Erro ao atualizar item: ' + res.status);
    return await res.json().catch(()=>null);
  } catch (err) {
    console.error(err);
  }
}

async function removeItem(id) {
  try {
    const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Erro ao deletar item: ' + res.status);
    return await res.json().catch(()=>null);
  } catch (err) {
    console.error(err);
  }
}

/* Render */
function renderList(items) {
  itemList.innerHTML = '';
  if (!items || items.length === 0) return;

  items.forEach(item => {
    const li = document.createElement('li');
    li.className = 'item';

    const text = document.createElement('div');
    text.className = 'text';
    text.textContent = item.name;

    const actions = document.createElement('div');
    actions.className = 'actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'small-btn edit-btn';
    editBtn.textContent = 'Editar';
    editBtn.addEventListener('click', () => startEdit(item));

    const delBtn = document.createElement('button');
    delBtn.className = 'small-btn delete-btn';
    delBtn.textContent = 'Excluir';
    delBtn.addEventListener('click', () => confirmDelete(item.id));

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    li.appendChild(text);
    li.appendChild(actions);
    itemList.appendChild(li);
  });
}

/* Edit */
function startEdit(item) {
  editingId = item.id;
  input.value = item.name;
  btnSave.textContent = 'Atualizar Item';
  btnCancel.classList.remove('hidden');
  input.focus();
}

/* Resetar formulário para modo adicionar */
function resetForm() {
  editingId = null;
  input.value = '';
  btnSave.textContent = 'Adicionar Item';
  btnCancel.classList.add('hidden');
}

/* Modal de confirmação */
function confirmDelete(id) {
  pendingDeleteId = id;
  confirmModal.classList.remove('hidden');
}

/* Modal botões */
confirmNo.addEventListener('click', () => {
  pendingDeleteId = null;
  confirmModal.classList.add('hidden');
});

confirmYes.addEventListener('click', async () => {
  if (!pendingDeleteId) return;
  await removeItem(pendingDeleteId);
  pendingDeleteId = null;
  confirmModal.classList.add('hidden');
  await loadItems();
});
