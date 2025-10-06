// Seleção dos elementos
const video = document.getElementById("webcam");                 // pega o <video> onde a câmera aparece
const fotoResultado = document.getElementById("fotoResultado");  // pega o <img> onde a foto final será mostrada
const videoResultado = document.getElementById("videoResultado");// pega o <video> onde o vídeo gravado será mostrado

const Ligar = document.getElementById("ligar");                  // botão: ligar câmera
const TirarFoto = document.getElementById("tirarFoto");          // botão: tirar foto
const Gravar = document.getElementById("gravar");                // botão: começar a gravar
const Parar = document.getElementById("parar");                  // botão: parar a gravação
const Filtro = document.getElementById("filtro");                // select: escolher filtro (normal/P&B/sépia)
const campoMensagem = document.getElementById("feedback");       // parágrafo: mostra mensagens para o usuário
const campoAudio = document.getElementById("audio");             // checkbox: se vai gravar com áudio

// Variáveis de controle
let streamDeVideo = null;                                        // guarda a transmissão da câmera (stream)
let gravadorDeVideo = null;                                      // guarda o objeto MediaRecorder (gravador)
let partesDoVideo = [];                                          // guarda os pedaços do vídeo gravado
let estaGravando = false;                                        // indica se está gravando no momento

// Ligar a câmera
Ligar.addEventListener("click", async function () {              // quando clicar no botão "Ligar"
  try {                                                          // tenta executar o código abaixo
    streamDeVideo = await navigator.mediaDevices.getUserMedia({  // pede permissão e pega a câmera (e áudio se marcado)
      video: true,
      audio: campoAudio.checked
    });

    video.srcObject = streamDeVideo;                             // mostra a câmera ao vivo dentro do <video>
    campoMensagem.textContent = "Câmera ligada!";                // mensagem de sucesso

  } catch (erro) {                                               // se der erro (sem permissão, sem câmera, etc.)
    campoMensagem.textContent = "Erro ao acessar a câmera.";     // mostra mensagem de erro
  }
});

// Aplicar filtro visual
Filtro.addEventListener("change", function () {                  // quando trocar a opção do filtro
  video.style.filter = Filtro.value;                             // aplica o filtro escolhido no vídeo ao vivo
});

// Tirar foto (simples)
TirarFoto.addEventListener("click", function () {                // quando clicar no botão "Tirar Foto"
  if (streamDeVideo === null) {                                  // se a câmera não estiver ligada
    campoMensagem.textContent = "Ligue a câmera primeiro.";      // avisa o usuário
  } else {                                                       // se a câmera estiver ligada
    // Cria um canvas temporário apenas para capturar a imagem
    const quadroTemporario = document.createElement("canvas");   // cria um <canvas> só aqui dentro (temporário)
    quadroTemporario.width = 320;                                // largura da imagem final
    quadroTemporario.height = 240;                               // altura da imagem final

    const contextoTemporario = quadroTemporario.getContext("2d");// pega a "caneta" 2D para desenhar no canvas
    contextoTemporario.filter = Filtro.value;                    // aplica o mesmo filtro escolhido no seletor
    contextoTemporario.drawImage(                                // desenha o frame atual do vídeo dentro do canvas
      video, 0, 0, quadroTemporario.width, quadroTemporario.height
    );

    // Converte o que foi desenhado em imagem e mostra
    fotoResultado.src = quadroTemporario.toDataURL("image/png"); // transforma o canvas em PNG e mostra no <img>
    campoMensagem.textContent = "Foto capturada!";               // mensagem de sucesso
  }
});

// Gravar vídeo
Gravar.addEventListener("click", function () {                   // quando clicar no botão "Gravar"
  if (streamDeVideo === null) {                                  // se a câmera não estiver ligada
    campoMensagem.textContent = "Ligue a câmera primeiro.";      // avisa o usuário
  } else {                                                       // se a câmera estiver ligada
    gravadorDeVideo = new MediaRecorder(streamDeVideo);          // cria o gravador usando o stream da câmera
    partesDoVideo = [];                                          // zera a lista de pedaços do vídeo

    gravadorDeVideo.ondataavailable = function (evento) {        // toda vez que houver dados disponíveis
      partesDoVideo.push(evento.data);                           // guarda os pedaços no array
    };

    gravadorDeVideo.onstop = function () {                       // quando a gravação for parada
      const arquivoDeVideo = new Blob(partesDoVideo, {           // junta os pedaços em um único arquivo (Blob)
        type: "video/webm"
      });
      const urlDoVideo = URL.createObjectURL(arquivoDeVideo);    // cria um link temporário para o vídeo
      videoResultado.src = urlDoVideo;                           // mostra o vídeo gravado no <video> de resultado
    };

    gravadorDeVideo.start();                                     // inicia a gravação
    estaGravando = true;                                         // marca que está gravando
    campoMensagem.textContent = "Gravando vídeo...";             // mensagem de status
  }
});

Pausar.addEventListener('click', () => {
    // Verifica se o vídeo está pausado e faz o contrário
    if (webcam.paused) {
      webcam.play();
      feedback.textContent = 'Gravando...';
    } else {
      webcam.pause();
      feedback.textContent = 'Gravação pausada.';
    }
  });

// Parar gravação
Parar.addEventListener("click", function () {                    // quando clicar no botão "Parar"
  if (estaGravando === true) {                                   // se realmente estiver gravando
    gravadorDeVideo.stop();                                      // para a gravação (dispara onstop acima)
    estaGravando = false;                                        // atualiza o estado
    campoMensagem.textContent = "Gravação finalizada!";          // mensagem de sucesso
  } else {                                                       // se não estiver gravando
    campoMensagem.textContent = "Nenhuma gravação em andamento.";// avisa o usuário
  }
});
