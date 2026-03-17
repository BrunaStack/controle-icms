let notasFiscais = JSON.parse(localStorage.getItem("notas_icms")) || [];

const inputNf = document.getElementById("nf");
const inputData = document.getElementById("data");
const inputCliente = document.getElementById("cliente");
const selectEnviado = document.getElementById("sim-nao");
const formulario = document.getElementById("inputs");

function mostrarTabelas() {
  const tabelaAtual = document.getElementById("tabela-corpo");
  const tabelaHistorico = document.getElementById("tabela-historico");

  // Limpa tudo antes de desenhar
  if (tabelaAtual) tabelaAtual.innerHTML = "";
  if (tabelaHistorico) tabelaHistorico.innerHTML = "";

  // Pega a data de hoje para fazer a conta
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  notasFiscais.forEach(function (nota, index) {
    // Matemática dos dias
    const dataEntrada = new Date(nota.data);
    dataEntrada.setHours(dataEntrada.getHours() + 12); // Ajuste de fuso horário pra não dar erro
    dataEntrada.setHours(0, 0, 0, 0);

    const diffTempo = Math.abs(hoje - dataEntrada);
    const diasDecorridos = Math.ceil(diffTempo / (1000 * 60 * 60 * 24));

    // Formata a data para aparecer padrão BR (DD/MM/AAAA)
    const dataFormatada = nota.data.split("-").reverse().join("/");

    // Cores e Textos
    let classeCor = "";
    let textoStatus = nota.status;

    if (nota.status === "Sem resposta") {
      textoStatus = `Sem resposta (${diasDecorridos} dias)`;
      if (diasDecorridos >= 3) {
        classeCor = "status-vermelho";
      }
    } else if (nota.status === "Aguardando") {
      textoStatus = `Aguardando (${diasDecorridos} dias)`;
      if (diasDecorridos >= 5) {
        classeCor = "status-vermelho"; // Volta pro vermelho se enrolar mais de 5 dias
      } else {
        classeCor = "status-amarelo";
      }
    }

    if (nota.status === "Liberado") {
      // Injeta na página HISTORICO.HTML
      if (tabelaHistorico) {
        tabelaHistorico.innerHTML += `
          <tr class="status-verde">
            <td>${nota.nf}</td>
            <td>${dataFormatada}</td>
            <td>Liberado ✅</td>
            <td>
              <button class="btn-apagar" onclick="apagarNota(${index})">🗑️ Apagar</button>
            </td>
          </tr>
        `;
      }
    } else {
      // Injeta na página INDEX.HTML
      if (tabelaAtual) {
        tabelaAtual.innerHTML += `
          <tr class="${classeCor}">
            <td>${nota.nf}</td>
            <td>${dataFormatada}</td>
            <td>${nota.enviado}</td>
            <td>${nota.cliente}</td>
            <td>${textoStatus}</td>
            <td>
              <button class="btn-acao btn-aguardando" onclick="mudarParaAguardando(${index})">⏳ Aguardar</button>
              <button class="btn-acao btn-liberar" onclick="liberarNota(${index})">✅ Liberar</button>
              <button class="btn-acao btn-apagar" onclick="apagarNota(${index})">🗑️</button>
            </td>
          </tr>
        `;
      }
    }
  });
}

// O "if (formulario)" impede que a página de histórico dê erro procurando o form
if (formulario) {
  formulario.addEventListener("submit", function (e) {
    e.preventDefault();

    const notaNova = {
      nf: inputNf.value,
      data: inputData.value,
      cliente: inputCliente.value,
      enviado: selectEnviado.value,
      status: "Sem resposta", // Toda nota nasce com esse status
    };

    notasFiscais.push(notaNova);
    localStorage.setItem("notas_icms", JSON.stringify(notasFiscais));
    mostrarTabelas();
    formulario.reset(); // Limpa as caixinhas de input
  });
}

function mudarParaAguardando(index) {
  notasFiscais[index].status = "Aguardando";
  localStorage.setItem("notas_icms", JSON.stringify(notasFiscais));
  mostrarTabelas();
}

function liberarNota(index) {
  notasFiscais[index].status = "Liberado";
  localStorage.setItem("notas_icms", JSON.stringify(notasFiscais));
  mostrarTabelas();
}

function apagarNota(index) {
  if (confirm("Tem certeza que deseja apagar permanentemente esta nota?")) {
    notasFiscais.splice(index, 1); // Corta a nota fora da lista
    localStorage.setItem("notas_icms", JSON.stringify(notasFiscais));
    mostrarTabelas();
  }
}

// Roda a função principal assim que a página carrega
mostrarTabelas();
