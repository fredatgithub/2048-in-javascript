document.addEventListener('DOMContentLoaded', () => {
    const gridSize = 4;
    let grid = [];
    let score = 0;
    let bestScore = localStorage.getItem('bestScore') || 0;
    let gameOver = false;
    let gridContainer = document.querySelector('.grid-container');
    let tileContainer = document.querySelector('.tile-container');
    let scoreDisplay = document.getElementById('score');
    let bestScoreDisplay = document.getElementById('best-score');
    let newGameButton = document.getElementById('new-game');
    
    // Initialize the game
    function initGame() {
        grid = createEmptyGrid();
        score = 0;
        gameOver = false;
        scoreDisplay.textContent = '0';
        bestScoreDisplay.textContent = bestScore;
        
        // Clear the board
        tileContainer.innerHTML = '';
        
        // Add two initial tiles
        addRandomTile();
        addRandomTile();
        
        // Hide game over screen if visible
        const gameOverElement = document.querySelector('.game-over');
        if (gameOverElement) {
            gameOverElement.classList.remove('show');
        }
    }
    
    // Create an empty grid
    function createEmptyGrid() {
        return Array(gridSize).fill().map(() => Array(gridSize).fill(0));
    }
    
    // Add a random tile (2 or 4) to an empty cell
    function addRandomTile() {
        const emptyCells = [];
        
        // Find all empty cells
        for (let row = 0; row < gridSize; row++) {
            for (let col = 0; col < gridSize; col++) {
                if (grid[row][col] === 0) {
                    emptyCells.push({ row, col });
                }
            }
        }
        
        if (emptyCells.length > 0) {
            // Choose a random empty cell
            const { row, col } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            // 90% chance for 2, 10% chance for 4
            grid[row][col] = Math.random() < 0.9 ? 2 : 4;
            
            // Create and animate the new tile
            createTile(row, col, grid[row][col]);
            
            return true;
        }
        return false;
    }
    
    // Create a tile element
    function createTile(row, col, value) {
        const tile = document.createElement('div');
        tile.className = `tile tile-${value}`;
        tile.textContent = value;
        tile.dataset.row = row;
        tile.dataset.col = col;
        
        // Position the tile
        updateTilePosition(tile, row, col);
        
        tileContainer.appendChild(tile);
        return tile;
    }
    
    // Update tile position with animation
    function updateTilePosition(tile, row, col, isMerging = false) {
        const size = (gridContainer.offsetWidth - 15 * (gridSize - 1)) / gridSize;
        const x = col * (size + 15);
        const y = row * (size + 15);
        
        tile.style.width = `${size}px`;
        tile.style.height = `${size}px`;
        
        if (isMerging) {
            tile.style.transition = 'all 0.08s ease-in-out';
        } else {
            tile.style.transition = 'all 0.1s ease-in-out';
        }
        
        tile.style.transform = `translate(${x}px, ${y}px)`;
    }
    
    // Handle keyboard input
    document.addEventListener('keydown', (e) => {
        if (gameOver) return;
        
        let moved = false;
        
        switch (e.key) {
            case 'ArrowUp':
                moved = moveTiles('up');
                break;
            case 'ArrowDown':
                moved = moveTiles('down');
                break;
            case 'ArrowLeft':
                moved = moveTiles('left');
                break;
            case 'ArrowRight':
                moved = moveTiles('right');
                break;
            default:
                return; // Ignore other keys
        }
        
        if (moved) {
            // Add a new tile after a short delay to allow animations to complete
            setTimeout(() => {
                const moved = addRandomTile();
                updateScore();
                
                // Check for game over
                if (!moved && isGameOver()) {
                    endGame();
                }
            }, 150);
        }
    });
    
    // Move tiles in the specified direction
    function moveTiles(direction) {
        let moved = false;
        const newGrid = createEmptyGrid();
        
        // Create a copy of the current grid for comparison
        const oldGrid = grid.map(row => [...row]);
        
        // Process the grid based on direction
        if (direction === 'left') {
            for (let row = 0; row < gridSize; row++) {
                // Get non-zero tiles in the row
                const line = grid[row].filter(cell => cell !== 0);
                if (line.length === 0) continue;
                
                // Merge tiles
                const mergedLine = [];
                for (let i = 0; i < line.length; i++) {
                    if (i < line.length - 1 && line[i] === line[i + 1]) {
                        const mergedValue = line[i] * 2;
                        mergedLine.push(mergedValue);
                        score += mergedValue;
                        i++; // Skip next tile as it's merged
                        moved = true;
                    } else {
                        mergedLine.push(line[i]);
                    }
                }
                
                // Fill the new grid row
                for (let col = 0; col < mergedLine.length; col++) {
                    newGrid[row][col] = mergedLine[col];
                }
                
                // Check if any movement occurred
                if (!moved) {
                    moved = !arraysEqual(oldGrid[row], newGrid[row]);
                }
            }
        } 
        else if (direction === 'right') {
            for (let row = 0; row < gridSize; row++) {
                // Get non-zero tiles in the row (right to left)
                const line = grid[row].filter(cell => cell !== 0);
                if (line.length === 0) continue;
                
                // Merge tiles (right to left)
                const mergedLine = [];
                for (let i = line.length - 1; i >= 0; i--) {
                    if (i > 0 && line[i] === line[i - 1]) {
                        const mergedValue = line[i] * 2;
                        mergedLine.unshift(mergedValue);
                        score += mergedValue;
                        i--; // Skip next tile as it's merged
                        moved = true;
                    } else {
                        mergedLine.unshift(line[i]);
                    }
                }
                
                // Fill the new grid row from the right
                const startCol = gridSize - mergedLine.length;
                for (let col = 0; col < mergedLine.length; col++) {
                    newGrid[row][startCol + col] = mergedLine[col];
                }
                
                // Check if any movement occurred
                if (!moved) {
                    moved = !arraysEqual(oldGrid[row], newGrid[row]);
                }
            }
        } 
        else if (direction === 'up') {
            for (let col = 0; col < gridSize; col++) {
                // Get non-zero tiles in the column (top to bottom)
                const line = [];
                for (let row = 0; row < gridSize; row++) {
                    if (grid[row][col] !== 0) {
                        line.push(grid[row][col]);
                    }
                }
                if (line.length === 0) continue;
                
                // Merge tiles
                const mergedLine = [];
                for (let i = 0; i < line.length; i++) {
                    if (i < line.length - 1 && line[i] === line[i + 1]) {
                        const mergedValue = line[i] * 2;
                        mergedLine.push(mergedValue);
                        score += mergedValue;
                        i++; // Skip next tile as it's merged
                        moved = true;
                    } else {
                        mergedLine.push(line[i]);
                    }
                }
                
                // Fill the new grid column
                for (let row = 0; row < mergedLine.length; row++) {
                    newGrid[row][col] = mergedLine[row];
                }
                
                // Check if any movement occurred
                if (!moved) {
                    const oldCol = Array(gridSize).fill().map((_, i) => oldGrid[i][col]);
                    const newCol = Array(gridSize).fill().map((_, i) => newGrid[i][col]);
                    moved = !arraysEqual(oldCol, newCol);
                }
            }
        } 
        else if (direction === 'down') {
            for (let col = 0; col < gridSize; col++) {
                // Get non-zero tiles in the column (bottom to top)
                const line = [];
                for (let row = gridSize - 1; row >= 0; row--) {
                    if (grid[row][col] !== 0) {
                        line.push(grid[row][col]);
                    }
                }
                if (line.length === 0) continue;
                
                // Merge tiles (bottom to top)
                const mergedLine = [];
                for (let i = 0; i < line.length; i++) {
                    if (i < line.length - 1 && line[i] === line[i + 1]) {
                        const mergedValue = line[i] * 2;
                        mergedLine.push(mergedValue);
                        score += mergedValue;
                        i++; // Skip next tile as it's merged
                        moved = true;
                    } else {
                        mergedLine.push(line[i]);
                    }
                }
                
                // Fill the new grid column from the bottom
                const startRow = gridSize - mergedLine.length;
                for (let row = 0; row < mergedLine.length; row++) {
                    newGrid[startRow + row][col] = mergedLine[row];
                }
                
                // Check if any movement occurred
                if (!moved) {
                    const oldCol = Array(gridSize).fill().map((_, i) => oldGrid[i][col]);
                    const newCol = Array(gridSize).fill().map((_, i) => newGrid[i][col]);
                    moved = !arraysEqual(oldCol, newCol);
                }
            }
        }
        
        // Update the grid if it changed
        if (moved) {
            grid = newGrid;
            updateTilesPositions(direction);
        }
        
        return moved;
    }
    
    // Helper function to compare arrays
    function arraysEqual(a, b) {
        if (a.length !== b.length) return false;
        for (let i = 0; i < a.length; i++) {
            if (a[i] !== b[i]) return false;
        }
        return true;
    }
    
    // Update positions of all tiles after a move
    function updateTilesPositions(direction) {
        const tiles = document.querySelectorAll('.tile');
        const updated = [];
        
        // Mark all tiles for removal
        tiles.forEach(tile => {
            tile.dataset.remove = 'true';
        });
        
        // Create new tiles or update existing ones
        for (let row = 0; row < gridSize; row++) {
            for (let col = 0; col < gridSize; col++) {
                const value = grid[row][col];
                if (value !== 0) {
                    // Check if a tile with this value exists at a different position
                    let tile = findTile(row, col, value);
                    
                    if (tile) {
                        // Update existing tile
                        tile.dataset.remove = 'false';
                        updateTilePosition(tile, row, col, true);
                    } else {
                        // Create new tile (for merged tiles)
                        tile = createTile(row, col, value);
                        tile.style.opacity = '0';
                        setTimeout(() => {
                            tile.style.opacity = '1';
                        }, 10);
                    }
                    
                    updated.push(tile);
                }
            }
        }
        
        // Remove tiles that no longer exist (merged tiles)
        tiles.forEach(tile => {
            if (tile.dataset.remove === 'true') {
                tile.style.transform += ' scale(0)';
                setTimeout(() => {
                    tile.remove();
                }, 100);
            }
        });
    }
    
    // Find a tile at a specific position with a specific value
    function findTile(row, col, value) {
        const tiles = document.querySelectorAll('.tile');
        for (const tile of tiles) {
            const tileRow = parseInt(tile.dataset.row);
            const tileCol = parseInt(tile.dataset.col);
            const tileValue = parseInt(tile.textContent);
            
            if (tileValue === value && 
                ((tileRow === row && Math.abs(tileCol - col) === 1) || 
                 (tileCol === col && Math.abs(tileRow - row) === 1))) {
                return tile;
            }
        }
        return null;
    }
    
    // Update the score display
    function updateScore() {
        scoreDisplay.textContent = score;
        
        // Update best score if needed
        if (score > bestScore) {
            bestScore = score;
            bestScoreDisplay.textContent = bestScore;
            localStorage.setItem('bestScore', bestScore);
        }
    }
    
    // Check if the game is over (no more moves possible)
    function isGameOver() {
        // Check for any empty cells
        for (let row = 0; row < gridSize; row++) {
            for (let col = 0; col < gridSize; col++) {
                if (grid[row][col] === 0) {
                    return false; // Game is not over if there are empty cells
                }
                
                // Check adjacent cells for possible merges
                const value = grid[row][col];
                
                // Check right
                if (col < gridSize - 1 && grid[row][col + 1] === value) {
                    return false;
                }
                
                // Check down
                if (row < gridSize - 1 && grid[row + 1][col] === value) {
                    return false;
                }
            }
        }
        
        return true; // No empty cells and no possible merges
    }
    
    // End the game
    function endGame() {
        gameOver = true;
        
        // Create game over overlay if it doesn't exist
        let gameOverElement = document.querySelector('.game-over');
        
        if (!gameOverElement) {
            gameOverElement = document.createElement('div');
            gameOverElement.className = 'game-over';
            
            const message = document.createElement('div');
            message.className = 'game-over-message';
            message.textContent = 'Game Over!';
            
            const button = document.createElement('button');
            button.id = 'try-again';
            button.textContent = 'Try Again';
            button.className = 'new-game-button';
            button.style.marginTop = '20px';
            
            gameOverElement.appendChild(message);
            gameOverElement.appendChild(button);
            document.querySelector('.game-container').appendChild(gameOverElement);
            
            // Add event listener to the try again button
            button.addEventListener('click', initGame);
        }
        
        // Show the game over overlay
        setTimeout(() => {
            gameOverElement.classList.add('show');
        }, 300);
    }
    
    // New game button
    newGameButton.addEventListener('click', initGame);
    
    // Touch support for mobile devices
    let touchStartX = 0;
    let touchStartY = 0;
    let touchEndX = 0;
    let touchEndY = 0;
    
    document.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    }, false);
    
    document.addEventListener('touchend', (e) => {
        if (gameOver) return;
        
        touchEndX = e.changedTouches[0].clientX;
        touchEndY = e.changedTouches[0].clientY;
        
        const deltaX = touchEndX - touchStartX;
        const deltaY = touchEndY - touchStartY;
        
        // Determine the direction of the swipe
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            // Horizontal swipe
            if (deltaX > 0) {
                // Right swipe
                moveTiles('right');
            } else {
                // Left swipe
                moveTiles('left');
            }
        } else {
            // Vertical swipe
            if (deltaY > 0) {
                // Down swipe
                moveTiles('down');
            } else {
                // Up swipe
                moveTiles('up');
            }
        }
        
        // Add a new tile after a short delay
        setTimeout(() => {
            const moved = addRandomTile();
            updateScore();
            
            // Check for game over
            if (!moved && isGameOver()) {
                endGame();
            }
        }, 150);
    }, false);
    
    // Initialize the game when the page loads
    initGame();
});
