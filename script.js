const size = 10;
const mineCount = 15;
const boardElement = document.getElementById('board');
const resetBtn = document.getElementById('reset-btn');
let board = [];
let gameOver = false;

// Fonction vocale
function speakInsult() {
    window.speechSynthesis.cancel(); // Annule toute parole en cours pour éviter les chevauchements
    
    const message = new SpeechSynthesisUtterance("Fuck you bro!");
    const voices = window.speechSynthesis.getVoices();
    
    // Tente de trouver une voix masculine en anglais
    const maleVoice = voices.find(v => 
        v.lang.includes('en') && 
        (v.name.includes('David') || v.name.includes('Guy') || v.name.includes('Male'))
    );

    if (maleVoice) {
        message.voice = maleVoice; // Utilise la voix masculine si trouvée
    } else {
        // Fallback si aucune voix spécifique n'est trouvée (ajuste le pitch et le rate)
        message.lang = 'en-US';
        message.pitch = 0.7; // Rend la voix plus grave
        message.rate = 1.0;  // Vitesse normale
    }
    
    window.speechSynthesis.speak(message);
}

function setupGame() {
    boardElement.innerHTML = '';
    board = [];
    gameOver = false;
    resetBtn.innerText = '🙂';

    for (let y = 0; y < size; y++) {
        const row = [];
        for (let x = 0; x < size; x++) {
            const el = document.createElement('div');
            el.classList.add('cell');
            
            const cell = { x, y, isMine: false, revealed: false, flagged: false, element: el };

            // Clic Gauche
            el.addEventListener('click', () => revealCell(cell));

            // Clic Droit (Drapeau)
            el.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                if (gameOver || cell.revealed) return;
                cell.flagged = !cell.flagged;
                el.innerText = cell.flagged ? '🚩' : '';
            });

            boardElement.appendChild(el);
            row.push(cell);
        }
        board.push(row);
    }
    placeMines();
}

function placeMines() {
    let placed = 0;
    while (placed < mineCount) {
        let rx = Math.floor(Math.random() * size);
        let ry = Math.floor(Math.random() * size);
        if (!board[ry][rx].isMine) {
            board[ry][rx].isMine = true;
            placed++;
        }
    }
}

function revealCell(cell) {
    if (gameOver || cell.revealed || cell.flagged) return;
    cell.revealed = true;
    cell.element.classList.add('revealed');

    if (cell.isMine) {
        cell.element.classList.add('mine');
        cell.element.innerText = "\u{1F595}"; // Doigt d'honneur
        speakInsult();
        endGame(false);
    } else {
        const mines = countMines(cell.x, cell.y);
        if (mines > 0) {
            cell.element.innerText = mines;
        } else {
            // Révéler voisins si vide
            for (let i = -1; i <= 1; i++) {
                for (let j = -1; j <= 1; j++) {
                    const ny = cell.y + i, nx = cell.x + j;
                    if (board[ny] && board[ny][nx]) revealCell(board[ny][nx]);
                }
            }
        }
    }
}

function countMines(x, y) {
    let count = 0;
    for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
            if (board[y + i] && board[y + i][x + j]?.isMine) count++;
        }
    }
    return count;
}

function endGame(win) {
    gameOver = true;
    resetBtn.innerText = win ? '😎' : '😵';
    board.flat().forEach(c => {
        if (c.isMine) {
            c.element.classList.add('revealed');
            c.element.innerText = "\u{1F595}";
        }
    });
}

resetBtn.addEventListener('click', setupGame);
window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
setupGame();