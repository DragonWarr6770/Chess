var board = null;
var game = new Chess();

function pieceTheme (piece) {
    return 'https://chessboardjs.com/img/chesspieces/wikipedia/' + piece + '.png';
}

function onDrop (source, target) {
    var move = game.move({ from: source, to: target, promotion: 'q' });
    if (move === null) return 'snapback';
    updateUI();
}

function updateUI() {
    board.position(game.fen());
    renderNotation();
    calculateEval();
    updateEngineLog();
}

function renderNotation() {
    let history = game.history();
    let html = '';
    for (let i = 0; i < history.length; i += 2) {
        html += `<div class="move-row">
            <div class="move-num">${Math.floor(i/2)+1}</div>
            <div class="move-val">${history[i]}</div>
            <div class="move-val">${history[i+1] || ''}</div>
        </div>`;
    }
    $('#notation').html(html).scrollTop($('#notation')[0].scrollHeight);
}

// Simulated Evaluation Bar Logic (Material Based)
function calculateEval() {
    const weights = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
    let score = 0;
    
    game.board().forEach(row => {
        row.forEach(piece => {
            if (piece) {
                let val = weights[piece.type];
                score += (piece.color === 'w') ? val : -val;
            }
        });
    });

    // Translate score to percentage (50% is equal)
    let percent = 50 + (score * 5); 
    percent = Math.max(5, Math.min(95, percent)); // Keep within bounds
    $('#eval-bar').css('height', percent + '%');
}

function updateEngineLog() {
    const logs = [
        `d:22 (+${(Math.random()*0.5).toFixed(2)})`,
        `main: ${game.history().slice(-1)} ...`,
        `nps: 1.2M`,
        `hash: 45%`
    ];
    $('#engine-log').html(logs.join('<br>'));
}

// Controls
function undo() { game.undo(); updateUI(); }
function reset() { game.reset(); board.start(); updateUI(); }
function copy() { navigator.clipboard.writeText(game.fen()); alert("FEN Copied!"); }

board = Chessboard('board', {
    draggable: true,
    position: 'start',
    pieceTheme: pieceTheme,
    onDrop: onDrop,
    onSnapEnd: () => board.position(game.fen())
});

updateUI();