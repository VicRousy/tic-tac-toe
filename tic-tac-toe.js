// Player Facotry
const player = (name, marker) => {
  return{ name, marker}; 
};

//  Gameboard Module (IIFE)
const Gameboard = (() => {
  let board = ['', '', '',  '', '', '', '', '', ''];

  const getBoard = () => board;

  const placeMarker = (index, marker) => {
    if (board[index] === '') {
      board[index] = marker;
      return true;
    }
    return false;
  };

  const resetBoard = () => {
    board  = ['', '', '', '', '', '', '', '', '',];
  };

  return { getBoard, placeMarker, resetBoard };
})();


// GameController Modulle (IIFE)
const GameController = (() => {
  let player1 = player('Player 1', 'X');
  let player2 = player('Player 2', 'O');

  let currentPlayer = player1;
  let gameOver = false;

  const winningCombos = [
    [0,1,2], [3,4,5], [6,7,8],
    [0,3,6], [1,4,7], [2,5,8],
    [0,4,8], [2,4,6]
  ];

  const checkWinner = () => {
    const board = Gameboard.getBoard();
    for ( const combo of winningCombos) {
      const [ a, b, c ] = combo;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return currentPlayer;
      }
    }
    return null;
  };

  const checkTie = () => {
    return  Gameboard.getBoard().every(cell => cell !== '');
  };

  const startGame = (p1Name, p2Name) => {
    player1.name =  p1Name;
    player2.name = p2Name;
    currentPlayer = player1;
    gameOver = false;
    Gameboard.resetBoard();
  };

  const playRound = (index) => {
    if (gameOver) return;

    const placed = Gameboard.placeMarker(index, currentPlayer.marker);
    if (!placed) return;

    const winner = checkWinner();
    if (winner) {
      DisplayController.setStatus(`🎉 ${winner.name} wins!`);
      gameOver = true;
      return;
    }

    if (checkTie()) {
      DisplayController.setStatus("It's a tie! 🤝");
      gameOver = true;
      return;
    }

    currentPlayer = currentPlayer === player1 ? player2 : player1;
    DisplayController.setStatus(`${currentPlayer.name}'s turn (${currentPlayer.marker})`);
  };

  const resetGame = () => {
    Gameboard.resetBoard();
    currentPlayer = player1;
    gameOver = false;
  };

  const getCurrentPlayer = () => currentPlayer;

  return { playRound, resetGame, getCurrentPlayer, startGame };
})();

// DisplayController Module (IIFE)
const DisplayController = (() => {
  const boardDiv = document.getElementById('board');
  const statusMsg = document.getElementById('status-message');
  const startBtn = document.getElementById('start-btn');
  const restartBtn = document.getElementById('restart-btn');

   const renderBoard = () => {
    boardDiv.innerHTML = '';
    Gameboard.getBoard().forEach((cell, index) => {
      const cellDiv = document.createElement('div');
      cellDiv.classList.add('cell');
      cellDiv.textContent = cell;
      cellDiv.dataset.index = index;
      if (cell) cellDiv.classList.add('taken');
      boardDiv.appendChild(cellDiv);
    });
   };

   const setStatus = (msg) => {
    statusMsg.textContent = msg;
   };

   boardDiv.addEventListener('click', (e) => {
    if (!e.target.classList.contains('cell')) return;
    if (e.target.classList.contains('taken')) return;
    const index = e.target.dataset.index;
    GameController.playRound(parseInt(index));
    renderBoard();
  });

  startBtn.addEventListener('click', () => {
    const p1Name = document.getElementById('player1-name').value || 'Player 1';
    const p2Name = document.getElementById('player2-name').value || 'Player 2';
    GameController.startGame(p1Name, p2Name);
    renderBoard();
    restartBtn.style.display = 'inline-block';
    setStatus(`${p1Name}'s turn (X)`);
  });

  restartBtn.addEventListener('click', () => {
    GameController.resetGame();
    renderBoard();
    setStatus (`${GameController.getCurrentPlayer().name}'s turn`);
  });

  return { renderBoard, setStatus };
})();