class PacmanGame {
    constructor() {
        this.boardSize = { width: 19, height: 22 };
        this.board = [];
        this.score = 0;
        this.lives = 3;
        this.gameBoard = document.getElementById('game-board');
        this.scoreElement = document.getElementById('score');
        this.livesElement = document.getElementById('lives');
        this.statusElement = document.getElementById('game-status');
        this.pacmanPos = { x: 9, y: 15 };
        this.ghosts = [
            { pos: { x: 8, y: 9 }, color: 'red', behavior: 'chase' },
            { pos: { x: 9, y: 9 }, color: 'pink', behavior: 'ambush' },
            { pos: { x: 10, y: 9 }, color: 'cyan', behavior: 'patrol' }
        ];
        this.dots = 0;
        this.gameOver = false;
        this.direction = { x: 0, y: 0 };
        
        this.initializeBoard();
        this.setupEventListeners();
        this.gameLoop();
    }

    initializeBoard() {
        // Initialize the game board grid
        this.gameBoard.style.gridTemplateColumns = `repeat(${this.boardSize.width}, 20px)`;
        
        const mazeLayout = [
            "WWWWWWWWWWWWWWWWWWW",
            "W.........W........W",
            "W.WWW.WWW.W.WWW.WWW",
            "W.................W",
            "W.WWW.W.WWWWW.W.WWW",
            "W.....W...W...W...W",
            "WWWWW.WWW W WWW.WWW",
            "    W.W       W.W  ",
            "WWWWW.W WWW W W.WWW",
            "     .  WGW W  .   ",
            "WWWWW.W WWW W W.WWW",
            "    W.W       W.W  ",
            "WWWWW.W WWWWW W.WWW",
            "W.........W........W",
            "W.WWW.WWW.W.WWW.WWW",
            "W...W.....P.....W.W",
            "WWW.W.W.WWWWW.W.W.W",
            "W.....W...W...W...W",
            "W.WWWWWWW.W.WWWWW.W",
            "W.................W",
            "WWWWWWWWWWWWWWWWWWW"
        ];

        for (let y = 0; y < mazeLayout.length; y++) {
            this.board[y] = [];
            for (let x = 0; x < mazeLayout[y].length; x++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                
                switch (mazeLayout[y][x]) {
                    case 'W':
                        cell.classList.add('wall');
                        this.board[y][x] = 'wall';
                        break;
                    case '.':
                        cell.classList.add('dot');
                        this.board[y][x] = 'dot';
                        this.dots++;
                        break;
                    case 'P':
                        this.pacmanPos = { x, y };
                        this.board[y][x] = 'empty';
                        cell.classList.add('pacman');
                        break;
                    case 'G':
                        this.board[y][x] = 'empty';
                        break;
                    default:
                        this.board[y][x] = 'empty';
                }
                
                this.gameBoard.appendChild(cell);
            }
        }
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            if (this.gameOver) return;
            
            switch (e.key) {
                case 'ArrowUp':
                    this.direction = { x: 0, y: -1 };
                    break;
                case 'ArrowDown':
                    this.direction = { x: 0, y: 1 };
                    break;
                case 'ArrowLeft':
                    this.direction = { x: -1, y: 0 };
                    break;
                case 'ArrowRight':
                    this.direction = { x: 1, y: 0 };
                    break;
            }
        });
    }

    updatePacman() {
        const newPos = {
            x: this.pacmanPos.x + this.direction.x,
            y: this.pacmanPos.y + this.direction.y
        };

        if (this.isValidMove(newPos)) {
            const cells = this.gameBoard.children;
            const currentIndex = this.pacmanPos.y * this.boardSize.width + this.pacmanPos.x;
            const newIndex = newPos.y * this.boardSize.width + newPos.x;

            cells[currentIndex].classList.remove('pacman');
            cells[newIndex].classList.add('pacman');

            if (this.board[newPos.y][newPos.x] === 'dot') {
                this.board[newPos.y][newPos.x] = 'empty';
                cells[newIndex].classList.remove('dot');
                this.score += 10;
                this.scoreElement.textContent = this.score;
                this.dots--;

                if (this.dots === 0) {
                    this.win();
                }
            }

            this.pacmanPos = newPos;
        }
    }

    updateGhosts() {
        for (let ghost of this.ghosts) {
            let newPos = { ...ghost.pos };
            
            switch (ghost.behavior) {
                case 'chase':
                    // Directly chase Pacman
                    const dx = this.pacmanPos.x - ghost.pos.x;
                    const dy = this.pacmanPos.y - ghost.pos.y;
                    
                    if (Math.abs(dx) > Math.abs(dy)) {
                        newPos.x += Math.sign(dx);
                        if (!this.isValidMove(newPos)) {
                            newPos.x = ghost.pos.x;
                            newPos.y += Math.sign(dy);
                        }
                    } else {
                        newPos.y += Math.sign(dy);
                        if (!this.isValidMove(newPos)) {
                            newPos.y = ghost.pos.y;
                            newPos.x += Math.sign(dx);
                        }
                    }
                    break;
                    
                case 'ambush':
                    // Try to predict where Pacman is going
                    const aheadX = this.pacmanPos.x + this.direction.x * 4;
                    const aheadY = this.pacmanPos.y + this.direction.y * 4;
                    const ambushDx = aheadX - ghost.pos.x;
                    const ambushDy = aheadY - ghost.pos.y;
                    
                    if (Math.abs(ambushDx) > Math.abs(ambushDy)) {
                        newPos.x += Math.sign(ambushDx);
                        if (!this.isValidMove(newPos)) {
                            newPos.x = ghost.pos.x;
                            newPos.y += Math.sign(ambushDy);
                        }
                    } else {
                        newPos.y += Math.sign(ambushDy);
                        if (!this.isValidMove(newPos)) {
                            newPos.y = ghost.pos.y;
                            newPos.x += Math.sign(ambushDx);
                        }
                    }
                    break;
                    
                case 'patrol':
                    // Move in a semi-random pattern
                    if (!ghost.patrolDirection || Math.random() < 0.1) {
                        const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];
                        ghost.patrolDirection = directions[Math.floor(Math.random() * directions.length)];
                    }
                    
                    newPos.x += ghost.patrolDirection[0];
                    newPos.y += ghost.patrolDirection[1];
                    
                    if (!this.isValidMove(newPos)) {
                        const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];
                        ghost.patrolDirection = directions[Math.floor(Math.random() * directions.length)];
                        newPos = { ...ghost.pos };
                    }
                    break;
            }

            if (this.isValidMove(newPos)) {
                const cells = this.gameBoard.children;
                const currentIndex = ghost.pos.y * this.boardSize.width + ghost.pos.x;
                const newIndex = newPos.y * this.boardSize.width + newPos.x;

                cells[currentIndex].classList.remove('ghost', `ghost-${ghost.color}`);
                cells[newIndex].classList.add('ghost', `ghost-${ghost.color}`);

                ghost.pos = newPos;
            }

            // Check for collision with Pacman
            if (ghost.pos.x === this.pacmanPos.x && ghost.pos.y === this.pacmanPos.y) {
                this.handleCollision();
            }
        }
    }

    isValidMove(pos) {
        return pos.x >= 0 && pos.x < this.boardSize.width &&
               pos.y >= 0 && pos.y < this.boardSize.height &&
               this.board[pos.y][pos.x] !== 'wall';
    }

    handleCollision() {
        this.lives--;
        this.livesElement.textContent = this.lives;

        if (this.lives <= 0) {
            this.gameOver = true;
            this.showStatus('Game Over!');
            return;
        }

        // Reset positions
        this.resetPositions();
    }

    resetPositions() {
        const cells = this.gameBoard.children;
        
        // Remove current positions
        cells[this.pacmanPos.y * this.boardSize.width + this.pacmanPos.x].classList.remove('pacman');
        this.ghosts.forEach(ghost => {
            cells[ghost.pos.y * this.boardSize.width + ghost.pos.x].classList.remove('ghost', `ghost-${ghost.color}`);
        });

        // Reset to starting positions
        this.pacmanPos = { x: 9, y: 15 };
        this.ghosts = [
            { pos: { x: 8, y: 9 }, color: 'red', behavior: 'chase' },
            { pos: { x: 9, y: 9 }, color: 'pink', behavior: 'ambush' },
            { pos: { x: 10, y: 9 }, color: 'cyan', behavior: 'patrol' }
        ];
        this.direction = { x: 0, y: 0 };

        // Update visual positions
        cells[this.pacmanPos.y * this.boardSize.width + this.pacmanPos.x].classList.add('pacman');
        this.ghosts.forEach(ghost => {
            cells[ghost.pos.y * this.boardSize.width + ghost.pos.x].classList.add('ghost', `ghost-${ghost.color}`);
        });
    }

    win() {
        this.gameOver = true;
        this.showStatus('You Win!');
    }

    showStatus(message) {
        this.statusElement.textContent = message;
        this.statusElement.style.display = 'block';
    }

    gameLoop() {
        if (!this.gameOver) {
            this.updatePacman();
            this.updateGhosts();
            setTimeout(() => this.gameLoop(), 200);
        }
    }
}

// Start the game when the page loads
window.addEventListener('load', () => {
    new PacmanGame();
});