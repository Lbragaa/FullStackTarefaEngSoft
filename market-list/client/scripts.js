

/*
  --------------------------------------------------------------------------------------
  Função para obter a lista existente do servidor via requisição GET
  --------------------------------------------------------------------------------------
*/
const getList = async () => {
  let url = 'http://127.0.0.1:5000/produtos';
  fetch(url, {
    method: 'get',
  })
    .then((response) => response.json())
    .then((data) => {
      data.produtos.forEach(item => insertList(item.nome, item.quantidade, item.valor, item.id))
    })
    .catch((error) => {
      console.error('Error:', error);
    });
}

/*
  --------------------------------------------------------------------------------------
  Chamada da função para carregamento inicial dos dados
  --------------------------------------------------------------------------------------
*/
getList()


/*
  --------------------------------------------------------------------------------------
  Função para colocar um item na lista do servidor via requisição POST
  --------------------------------------------------------------------------------------
*/
const postItem = async (inputProduct, inputQuantity, inputPrice) => {
  const formData = new FormData();
  formData.append('nome', inputProduct);
  formData.append('quantidade', inputQuantity);
  formData.append('valor', inputPrice);

  let url = 'http://127.0.0.1:5000/produto';
  fetch(url, {
    method: 'post',
    body: formData
  })
    .then((response) => response.json())
    .then(() => refreshList())
    .catch((error) => {
      console.error('Error:', error);
    });
}

// Criar config.py


/*
  --------------------------------------------------------------------------------------
  Função para criar um botão close para cada item da lista
  --------------------------------------------------------------------------------------
*/
const insertButton = (parent) => {
  let span = document.createElement("span");
  let txt = document.createTextNode("\u00D7");
  span.className = "close";
  span.appendChild(txt);
  parent.appendChild(span);
}

const insertEditButton = (parent) => {
  let span = document.createElement("span");
  let txt = document.createTextNode("\u270E"); // ✎
  span.className = "edit";
  span.style.marginRight = '8px';
  span.appendChild(txt);
  parent.appendChild(span);
}


/*
  --------------------------------------------------------------------------------------
  Função para remover um item da lista de acordo com o click no botão close
  --------------------------------------------------------------------------------------
*/
const removeElement = () => {
  let close = document.getElementsByClassName("close");
  // var table = document.getElementById('myTable');
  let i;
  for (i = 0; i < close.length; i++) {
    close[i].onclick = function () {
      let div = this.parentElement.parentElement;
      const nomeItem = div.getElementsByTagName('td')[0].innerHTML
      if (confirm("Você tem certeza?")) {
        div.remove()
        deleteItem(nomeItem)
        alert("Removido!")
      }
    }
  }
}

const editElement = () => {
  let edits = document.getElementsByClassName("edit");
  for (let i = 0; i < edits.length; i++) {
    edits[i].onclick = function () {
      let row = this.parentElement.parentElement;
      const id = row.getAttribute('data-id');
      const currentName = row.getElementsByTagName('td')[0].innerHTML;
      const currentQty = row.getElementsByTagName('td')[1].innerHTML;
      const currentPrice = row.getElementsByTagName('td')[2].innerHTML;

      const name = prompt('Novo nome:', currentName);
      if (name === null) return; // cancel
      const qtyStr = prompt('Nova quantidade:', currentQty);
      if (qtyStr === null) return;
      const priceStr = prompt('Novo valor:', currentPrice);
      if (priceStr === null) return;

      const quantity = parseInt(qtyStr, 10);
      const price = parseFloat(priceStr);
      if (name === '' || isNaN(quantity) || isNaN(price)) {
        alert('Valores inválidos.');
        return;
      }

      putItem(id, name, quantity, price)
        .then(() => {
          row.getElementsByTagName('td')[0].innerHTML = name;
          row.getElementsByTagName('td')[1].innerHTML = quantity;
          row.getElementsByTagName('td')[2].innerHTML = price;
          alert('Atualizado!');
        })
        .catch((error) => {
          console.error('Error:', error);
          alert('Falha ao atualizar.');
        });
    }
  }
}

const putItem = async (id, name, quantity, price) => {
  let url = 'http://127.0.0.1:5000/produto';
  return fetch(url, {
    method: 'put',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: Number(id), nome: name, quantidade: Number(quantity), valor: Number(price) })
  }).then(r => r.json());
}

const refreshList = () => {
  const table = document.getElementById('myTable');
  // remove all rows except the header
  while (table.rows.length > 1) {
    table.deleteRow(1);
  }
  getList();
}

/*
  --------------------------------------------------------------------------------------
  Função para deletar um item da lista do servidor via requisição DELETE
  --------------------------------------------------------------------------------------
*/
const deleteItem = (item) => {
  console.log(item)
  let url = 'http://127.0.0.1:5000/produto?nome=' + item;
  fetch(url, {
    method: 'delete'
  })
    .then((response) => response.json())
    .catch((error) => {
      console.error('Error:', error);
    });
}

/*
  --------------------------------------------------------------------------------------
  Função para adicionar um novo item com nome, quantidade e valor 
  --------------------------------------------------------------------------------------
*/
const newItem = () => {
  let inputProduct = document.getElementById("newInput").value;
  let inputQuantity = document.getElementById("newQuantity").value;
  let inputPrice = document.getElementById("newPrice").value;

  if (inputProduct === '') {
    alert("Escreva o nome de um item!");
  } else if (isNaN(inputQuantity) || isNaN(inputPrice)) {
    alert("Quantidade e valor precisam ser números!");
  } else {
    insertList(inputProduct, inputQuantity, inputPrice)
    postItem(inputProduct, inputQuantity, inputPrice)
    alert("Item adicionado!")
  }
}

/*
  --------------------------------------------------------------------------------------
  Função para inserir items na lista apresentada
  --------------------------------------------------------------------------------------
*/
const insertList = (nameProduct, quantity, price, id) => {
  var item = [nameProduct, quantity, price]
  var table = document.getElementById('myTable');
  var row = table.insertRow();
  if (id !== undefined && id !== null) {
    row.setAttribute('data-id', id);
  }

  for (var i = 0; i < item.length; i++) {
    var cel = row.insertCell(i);
    cel.textContent = item[i];
  }
  const actionCell = row.insertCell(-1);
  insertEditButton(actionCell);
  insertButton(actionCell);
  document.getElementById("newInput").value = "";
  document.getElementById("newQuantity").value = "";
  document.getElementById("newPrice").value = "";

  removeElement()
  editElement()
}
