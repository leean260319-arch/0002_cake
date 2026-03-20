
    const CONFIG = {
        canvasWidth: 360,
        canvasHeight: 460,
        plateRadius: 38,
        cakeRadius: 9,
        colors: {
            strawberry: '#FF6B6B',
            chocolate: '#8B4513',
            vanilla: '#FFE4B5',
            matcha: '#00B894',
            blueberry: '#4169E1',
            purple: '#9B59B6',
            orange: '#E67E22',
            cyan: '#00BCD4'
        },
        colorKeys: ['strawberry', 'chocolate', 'vanilla', 'matcha', 'blueberry', 'purple', 'orange', 'cyan']
    };

    let gameState = {
        level: 1,
        score: 0,
        targetScore: 500,
        moves: 0,
        maxMoves: 25,
        plates: [],
        selectedPlate: null,
        isAnimating: false,
        emptyPlates: 2,
        totalPlates: 5,
        numColors: 3,
        history: [],
        hintsUsed: 0,
        maxHints: 3
    };

    const canvas = document.getElementById('game-canvas'), ctx = canvas.getContext('2d');
    canvas.width = CONFIG.canvasWidth;
    canvas.height = CONFIG.canvasHeight;

    function calculatePlateSize() {
        const n = gameState.plates.length || gameState.totalPlates;
        if (n <= 5) return { radius: 38, spacing: 110, cakeRadius: 9 };
        if (n <= 7) return { radius: 32, spacing: 95, cakeRadius: 8 };
        if (n <= 9) return { radius: 28, spacing: 82, cakeRadius: 7 };
        if (n <= 12) return { radius: 24, spacing: 72, cakeRadius: 6 };
        return { radius: 20, spacing: 60, cakeRadius: 5 };
    }

    let plateSize = calculatePlateSize();

    function calculateDifficulty(level) {
        // Colors: start at 3, increase every 300 levels, max 10
        const numColors = Math.min(10, 3 + Math.floor((level - 1) / 300));
        
        // Empty plates: 2 at start, increase every 500 levels, max 4
        const emptyPlates = Math.min(4, 2 + Math.floor((level - 1) / 500));
        
        const totalPlates = numColors + emptyPlates;
        const maxMoves = Math.min(150, level * 5 + 20);
        const targetScore = level * 100;
        
        return { numColors, totalPlates, maxMoves, targetScore, emptyPlates };
    }
        const numColors = Math.min(8, 3 + Math.floor((level - 1) / 300));
        const totalPlates = numColors + 2;
        const maxMoves = Math.min(100, level * 5 + 20);
        const targetScore = level * 100;
        
        // Colors: start at 3, increase every 300 levels, max 10
        const numColors = Math.min(10, 3 + Math.floor((level - 1) / 300));
        
        // Empty plates: 2 at start, increase every 500 levels, max 4
        const emptyPlates = Math.min(4, 2 + Math.floor((level - 1) / 500));
        
        const totalPlates = numColors + emptyPlates;
        const maxMoves = Math.min(150, level * 5 + 20);
        // Colors: start at 3, increase every 300 levels, max 10
        const numColors = Math.min(10, 3 + Math.floor((level - 1) / 300));
        
        // Empty plates: 2 at start, increase every 500 levels, max 4
        const emptyPlates = Math.min(4, 2 + Math.floor((level - 1) / 500));
        
        const totalPlates = numColors + emptyPlates;
        const maxMoves = Math.min(150, level * 5 + 20);
        const targetScore = level * 100;
        
        return { numColors, totalPlates, maxMoves, targetScore, emptyPlates };
    }

    function initGame() {
        const diff = calculateDifficulty(gameState.level);
        gameState.numColors = diff.numColors;
        gameState.totalPlates = diff.totalPlates;
        gameState.maxMoves = diff.maxMoves;
        gameState.targetScore = diff.targetScore;
        gameState.emptyPlates = diff.emptyPlates;
        gameState.emptyPlates = 2;
        
        plateSize = calculatePlateSize();
        
        generateSolvablePlates();
        calculatePlatePositions();
        gameState.history = [];
        gameState.hintsUsed = 0;
        gameState.moves = 0;
        gameState.selectedPlate = null;
        
        render();
        updateUI();
    }

    function generateSolvablePlates() {
        const { numColors, emptyPlates } = calculateDifficulty(gameState.level);
        const usedColors = CONFIG.colorKeys.slice(0, numColors);
        
        let allCakes = [];
        for (let i = 0; i < 6; i++) {
            usedColors.forEach(color => allCakes.push(color));
        }
        
        for (let i = allCakes.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [allCakes[i], allCakes[j]] = [allCakes[j], allCakes[i]];
        }
        
        let state = [];
        const platesCount = numColors + emptyPlates;
        const platesCount = numColors + 2;
        let cakeIndex = 0;
        
        for (let i = 0; i < platesCount; i++) {
            const plate = [];
            if (i < numColors) {
                for (let j = 0; j < 6 && cakeIndex < allCakes.length; j++) {
                    plate.push(allCakes[cakeIndex++]);
                }
            }
            state.push(plate);
        }
        
        for (let pass = 0; pass < 40; pass++) {
            const fromIdx = Math.floor(Math.random() * state.length);
            const toIdx = Math.floor(Math.random() * state.length);
            if (fromIdx !== toIdx && state[fromIdx].length > 0 && state[toIdx].length < 6) {
                state[toIdx].push(state[fromIdx].pop());
            }
        }
        
        let completed = state.filter(p => p.length === 6 && p.every(c => c === p[0])).length;
        let attempts = 0;
        while (completed > 0 && attempts < 50) {
            const completedIdx = state.findIndex(p => p.length === 6 && p.every(c => c === p[0]));
            if (completedIdx !== -1) {
                const cake = state[completedIdx].pop();
                let moved = false;
                const targets = state.map((_, i) => i).filter(i => i !== completedIdx && state[i].length < 6);
                for (let target of targets) {
                    const testPlate = [...state[target], cake];
                    if (!(testPlate.length === 6 && testPlate.every(c => c === cake))) {
                        state[target].push(cake);
                        moved = true;
                        break;
                    }
                }
                if (!moved) state[completedIdx].push(cake);
            }
            completed = state.filter(p => p.length === 6 && p.every(c => c === p[0])).length;
            attempts++;
        }
        
        gameState.plates = state.map((cakes, i) => ({ cakes, x: 0, y: 0, visualY: 0 }));
    }

    function calculatePlatePositions() {
        const n = gameState.plates.length;
        const perRow = Math.ceil(Math.sqrt(n));
        const { radius, spacing } = plateSize;
        
        gameState.plates.forEach((p, i) => {
            p.x = (i % perRow) * spacing + spacing / 2;
            p.y = Math.floor(i / perRow) * spacing + 40;
            p.visualY = 0;
        });
    }

    function render() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const { radius, cakeRadius: cRadius } = plateSize;
        
        gameState.plates.forEach((p, i) => {
            const isSelected = gameState.selectedPlate === i;
            const drawY = p.y + (p.visualY || 0);
            
            ctx.beginPath();
            ctx.arc(p.x, drawY + 3, radius, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0,0,0,0.1)';
            ctx.fill();
            
            ctx.beginPath();
            ctx.arc(p.x, drawY, radius, 0, Math.PI * 2);
            ctx.fillStyle = '#FFF';
            ctx.fill();
            ctx.strokeStyle = isSelected ? '#6C5CE7' : '#E8E8E8';
            ctx.lineWidth = isSelected ? 4 : 3;
            ctx.stroke();
            
            if (p.cakes.length) {
                drawCakes(p.x, drawY, p.cakes, cRadius);
            }
        });
    }

    function drawCakes(cx, cy, cakes, cRadius) {
        const dr = 12;
        cakes.forEach((c, i) => {
            const angle = (i * 60 - 90) * Math.PI / 180;
            ctx.beginPath();
            ctx.arc(cx + Math.cos(angle) * dr, cy + Math.sin(angle) * dr, cRadius, 0, Math.PI * 2);
            ctx.fillStyle = CONFIG.colors[c];
            ctx.fill();
        });
    }

    canvas.addEventListener('click', e => {
        const r = canvas.getBoundingClientRect();
        const x = (e.clientX - r.left) * (canvas.width / r.width);
        const y = (e.clientY - r.top) * (canvas.height / r.height);
        
        let clicked = null;
        const { radius } = plateSize;
        gameState.plates.forEach((p, i) => {
            if (Math.hypot(x - p.x, y - (p.y + (p.visualY || 0))) < radius) {
                clicked = i;
            }
        });
        
        if (clicked !== null) handleClick(clicked);
    });

    function handleClick(idx) {
        if (gameState.isAnimating) return;
        
        const plate = gameState.plates[idx];
        
        if (gameState.selectedPlate === null) {
            if (plate.cakes.length > 0) {
                gameState.selectedPlate = idx;
                gsap.to(plate, { visualY: -10, duration: 0.15, onUpdate: render });
            }
        } else if (gameState.selectedPlate === idx) {
            const p = gameState.plates[idx];
            gsap.to(p, { visualY: 0, duration: 0.15, onUpdate: render, onComplete: () => {
                p.visualY = 0;
                render();
            }});
            gameState.selectedPlate = null;
        } else {
            tryMove(gameState.selectedPlate, idx);
        }
    }

    function tryMove(from, to) {
        const f = gameState.plates[from];
        const t = gameState.plates[to];
        const cake = f.cakes[f.cakes.length - 1];
        
        if (t.cakes.length >= 6 || (t.cakes.length > 0 && t.cakes[t.cakes.length - 1] !== cake)) {
            shake(to);
            return;
        }
        
        // If validation passes but there's still old code below, skip to the new multi-move logic
        return;
        
        gameState.isAnimating = true;
        gameState.moves++;
        
        f.cakes.pop();
        t.cakes.push(cake);
        
        gameState.history.push({ from, to, cake });
        
        gsap.to(f, { visualY: 0, duration: 0.15 });
        
        animateMove(to, () => {
            gameState.isAnimating = false;
            gameState.selectedPlate = null;
            updateUI();
            checkWin();
            render();
        // Count consecutive same-colored cakes at top of source
        const cake = f.cakes[f.cakes.length - 1];
        let consecutiveCount = 0;
        for (let i = f.cakes.length - 1; i >= 0; i--) {
            if (f.cakes[i] === cake) consecutiveCount++;
            else break;
        }
        
        // Calculate how many can fit in destination
        const spaceAvailable = 6 - t.cakes.length;
        const canMove = Math.min(consecutiveCount, spaceAvailable);
        
        if (canMove === 0) {
            shake(to);
            return;
        }
        
        // If can move more than 1, use multi-move
        if (canMove > 1) {
            tryMoveMulti(from, to, canMove);
        } else {
            // Single move (original behavior)
            gameState.isAnimating = true;
            gameState.moves++;
            
            f.cakes.pop();
            t.cakes.push(cake);
            
            gameState.history.push({ from, to, cake });
            
            gsap.to(f, { visualY: 0, duration: 0.15 });
            
            animateMove(to, () => {
                gameState.isAnimating = false;
                gameState.selectedPlate = null;
                updateUI();
                checkWin();
                render();
            });
        }
    }

    function tryMoveMulti
    }

    function tryMoveMulti(from, to, count) {
        const f = gameState.plates[from];
        const t = gameState.plates[to];
        
        gameState.isAnimating = true;
        gameState.moves++;
        
        // Move multiple cakes
        const cakesToMove = [];
        for (let i = 0; i < count; i++) {
            cakesToMove.push(f.cakes.pop());
        }
        cakesToMove.forEach(cake => t.cakes.push(cake));
        
        // Save history
        gameState.history.push({ from, to, cakes: cakesToMove });
        
        // Reset source visual
        gsap.to(f, { visualY: 0, duration: 0.15 });
        
        // Animate with multi-cake effect
        animateMultiMove(to, cakesToMove.length, () => {
            gameState.isAnimating = false;
            gameState.selectedPlate = null;
            updateUI();
            checkWin();
            render();
        });
    }

    function animateMultiMove(toIdx, count, cb) {
        const to = gameState.plates[toIdx];
        // Bounce animation - more bounces for more cakes
        const bounces = Math.min(count, 4);
        gsap.fromTo(to, { visualY: -15 - (count * 3) }, { 
            visualY: 0, 
            duration: 0.3 + (count * 0.05), 
            ease: 'back.out(1.5)', 
            onUpdate: render, 
            onComplete: cb 
        });
    }

    function animateMove(toIdx, cb) {
        const to = gameState.plates[toIdx];
        gsap.fromTo(to, { visualY: -15 }, { visualY: 0, duration: 0.25, ease: 'back.out(1.5)', onUpdate: render, onComplete: cb });
    }

    function shake(idx) {
        const p = gameState.plates[idx];
        const origX = p.x;
        gsap.fromTo(p, { x: p.x - 4 }, { x: p.x + 4, duration: 0.05, repeat: 5, yoyo: true, onUpdate: render, onComplete: () => {
            p.x = origX;
            render();
        }});
    }

    function checkWin() {
        const completedPlates = gameState.plates.filter(p => p.cakes.length === 6 && p.cakes.every(c => c === p.cakes[0]));
        
        if (completedPlates.length === gameState.numColors) {
            gameState.score = gameState.targetScore;
            document.getElementById('victory-modal').classList.add('active');
            document.getElementById('final-score').textContent = `Score: ${gameState.score}`;
            return;
        }
        
        if (gameState.moves >= gameState.maxMoves) {
            document.getElementById('fail-modal').classList.add('active');
            document.getElementById('fail-message').textContent = `${gameState.moves} moves used`;
        }
    }

    function updateUI() {
        document.getElementById('level-display').textContent = `LEVEL ${gameState.level}`;
        document.getElementById('score-display').textContent = `${gameState.score} / ${gameState.targetScore}`;
        document.getElementById('moves-display').textContent = `Moves: ${gameState.moves} / ${gameState.maxMoves}`;
        document.getElementById('empty-display').textContent = `Empty: ${gameState.emptyPlates}/${gameState.totalPlates}`;
        document.getElementById('progress-fill').style.width = `${Math.min(100, (gameState.score / gameState.targetScore) * 100)}%`;
    }

    function showHint() {
        if (gameState.hintsUsed >= gameState.maxHints) return;
        
        const move = findBestMove();
        if (!move) return;
        
        gameState.hintsUsed++;
        
        const p = gameState.plates[move.from];
        gsap.fromTo(p, { visualY: -8 }, { visualY: -8, duration: 0.1, repeat: 3, yoyo: true, onUpdate: render });
        
        setTimeout(() => {
            if (gameState.selectedPlate !== move.from) {
                gameState.selectedPlate = move.from;
                gsap.to(p, { visualY: -10, duration: 0.15, onUpdate: render });
            }
        }, 600);
    }

    function findBestMove() {
        let best = null, bestScore = -Infinity;
        
        for (let from = 0; from < gameState.plates.length; from++) {
            if (!gameState.plates[from].cakes.length) continue;
            
            const cake = gameState.plates[from].cakes.at(-1);
            
            for (let to = 0; to < gameState.plates.length; to++) {
                if (from === to || gameState.plates[to].cakes.length >= 6) continue;
                if (gameState.plates[to].cakes.length && gameState.plates[to].cakes.at(-1) !== cake) continue;
                
                let score = 0;
                const testCakes = [...gameState.plates[to].cakes, cake];
                
                if (testCakes.length === 6 && testCakes.every(c => c === cake)) score += 100;
                if (gameState.plates[to].cakes.length > 0) score += 10;
                
                if (score > bestScore) {
                    bestScore = score;
                    best = { from, to };
                }
            }
        }
        
        return best;
    }

    document.getElementById('undo-btn').onclick = () => {
        if (!gameState.history.length || gameState.isAnimating) return;
        const h = gameState.history.pop();
        gameState.plates[h.to].cakes.pop();
        gameState.plates[h.from].cakes.push(h.cake);
        gameState.moves = Math.max(0, gameState.moves - 1);
        updateUI();
        render();
    };

    document.getElementById('shuffle-btn').onclick = () => { initGame(); };
    document.getElementById('restart-btn').onclick = () => { initGame(); };
    document.getElementById('hint-btn').onclick = showHint;

    document.getElementById('settings-btn').onclick = () => document.getElementById('pause-modal').classList.add('active');
    document.getElementById('action-settings-btn').onclick = () => document.getElementById('pause-modal').classList.add('active');

    document.getElementById('resume-btn').onclick = () => document.getElementById('pause-modal').classList.remove('active');
    document.getElementById('pause-restart-btn').onclick = () => { document.getElementById('pause-modal').classList.remove('active'); initGame(); };
    document.getElementById('pause-level-btn').onclick = () => { document.getElementById('pause-modal').classList.remove('active'); showLevelSelect(); };
    document.getElementById('pause-settings-btn').onclick = () => { document.getElementById('pause-modal').classList.remove('active'); document.getElementById('settings-modal').classList.add('active'); };

    document.getElementById('replay-btn').onclick = () => { document.getElementById('victory-modal').classList.remove('active'); initGame(); };
    document.getElementById('next-btn').onclick = () => { document.getElementById('victory-modal').classList.remove('active'); gameState.level++; initGame(); };
    document.getElementById('fail-retry-btn').onclick = () => { document.getElementById('fail-modal').classList.remove('active'); initGame(); };

    document.getElementById('level-back-btn').onclick = () => document.getElementById('level-modal').classList.remove('active');
    document.getElementById('settings-back-btn').onclick = () => document.getElementById('settings-modal').classList.remove('active');

    ['sound', 'vib', 'hint'].forEach(id => {
        const el = document.getElementById(id + '-toggle');
        el.onclick = () => { el.className = 'toggle ' + (el.className.includes('on') ? 'off' : 'on'); };
    });

    let levelPage = 0;
    const levelsPerPage = 50;
    const totalLevels = 5000;

    function showLevelSelect() {
        levelPage = Math.floor((gameState.level - 1) / levelsPerPage);
        renderLevelPage();
        document.getElementById('level-modal').classList.add('active');
    }

    function renderLevelPage() {
        const g = document.getElementById('level-grid');
        g.innerHTML = '';
        
        const start = levelPage * levelsPerPage + 1;
        const end = Math.min(start + levelsPerPage - 1, totalLevels);
        
        document.getElementById('level-page-info').textContent = `${start} - ${end}`;
        
        for (let i = start; i <= end; i++) {
            const b = document.createElement('div');
            b.className = 'level-btn';
            b.textContent = i;
            b.onclick = () => {
                gameState.level = i;
                gameState.score = 0;
                gameState.moves = 0;
                document.getElementById('level-modal').classList.remove('active');
                initGame();
            };
            g.appendChild(b);
        }
        
        document.getElementById('level-prev-btn').disabled = levelPage === 0;
        document.getElementById('level-next-btn').disabled = (levelPage + 1) * levelsPerPage >= totalLevels;
    }

    document.getElementById('level-prev-btn').onclick = () => { if (levelPage > 0) { levelPage--; renderLevelPage(); } };
    document.getElementById('level-next-btn').onclick = () => { if ((levelPage + 1) * levelsPerPage < totalLevels) { levelPage++; renderLevelPage(); } };

    const tutorialSteps = [
        { title: "Select Plate", text: "Tap a plate to select it. The selected plate will rise up.", color: "#6C5CE7", animation: "select" },
        { title: "Move Cake", text: "Tap another plate to move the top cake. Only one cake moves at a time.", color: "#6C5CE7", animation: "move" },
        { title: "Same Color Rule", text: "You can only move to a plate that has the same color on top, or to an empty plate.", color: "#00B894", animation: "valid" },
        { title: "Empty Plates", text: "Empty plates are valuable! Use them to temporarily store cakes while sorting.", color: "#FDCB6E", animation: "empty" },
        { title: "Complete a Plate", text: "When a plate has 6 cakes of the same color, it's complete!", color: "#FF6B6B", animation: "complete" },
        { title: "Goal", text: "Complete all plates by sorting each color into its own plate. Good luck!", color: "#55EFC4", animation: "goal" }
    ];

    let tutorialStep = 0;

    function showTutorial() {
        tutorialStep = 0;
        updateTutorialContent();
        document.getElementById('tutorial-modal').classList.add('active');
    }

    function updateTutorialContent() {
        const step = tutorialSteps[tutorialStep];
        const content = document.getElementById('tutorial-content');
        const canvas = document.getElementById('tutorial-canvas');
        const ctx = canvas.getContext('2d');
        
        const dotsContainer = document.getElementById('tutorial-dots');
        dotsContainer.innerHTML = '';
        tutorialSteps.forEach((_, i) => {
            const dot = document.createElement('div');
            dot.className = 'tutorial-dot' + (i === tutorialStep ? ' active' : '');
            dotsContainer.appendChild(dot);
        });
        
        document.getElementById('tutorial-next-btn').textContent = tutorialStep === tutorialSteps.length - 1 ? 'START' : 'NEXT';
        
        content.innerHTML = `<div class="tutorial-step"><div class="tutorial-icon" style="background:${step.color}">${tutorialStep + 1}</div><div class="tutorial-text"><strong>${step.title}</strong><br>${step.text}</div></div>`;
        
        playTutorialAnimation(step.animation, ctx, canvas);
    }

    function playTutorialAnimation(type, ctx, canvas) {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        
        if (type === 'select') {
            gsap.to({}, {
                duration: 0.8,
                onUpdate: function() {
                    const progress = this.progress();
                    const offsetY = progress < 0.5 ? -10 * (progress * 2) : -10 * (1 - (progress - 0.5) * 2);
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    ctx.beginPath();
                    ctx.arc(cx, cy + 3, 28, 0, Math.PI * 2);
                    ctx.fillStyle = 'rgba(0,0,0,0.1)';
                    ctx.fill();
                    ctx.beginPath();
                    ctx.arc(cx, cy + offsetY, 28, 0, Math.PI * 2);
                    ctx.fillStyle = '#FFF';
                    ctx.fill();
                    ctx.strokeStyle = '#6C5CE7';
                    ctx.lineWidth = 3;
                    ctx.stroke();
                },
                onComplete: () => playTutorialAnimation('select', ctx, canvas)
            });
        } else if (type === 'move') {
            gsap.to({}, {
                duration: 1.2,
                onUpdate: function() {
                    const progress = this.progress();
                    const currentX = (cx - 50) + progress * 50;
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    ctx.beginPath();
                    ctx.arc(cx - 50, cy, 28, 0, Math.PI * 2);
                    ctx.fillStyle = '#FFF';
                    ctx.fill();
                    ctx.strokeStyle = '#E8E8E8';
                    ctx.lineWidth = 2;
                    ctx.stroke();
                    ctx.beginPath();
                    ctx.arc(currentX, cy - 15, 7, 0, Math.PI * 2);
                    ctx.fillStyle = CONFIG.colors.strawberry;
                    ctx.fill();
                    ctx.beginPath();
                    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
                    ctx.fillStyle = '#FFF';
                    ctx.fill();
                    ctx.strokeStyle = '#E8E8E8';
                    ctx.stroke();
                },
                onComplete: () => playTutorialAnimation('move', ctx, canvas)
            });
        } else if (type === 'valid') {
            ctx.beginPath();
            ctx.arc(cx - 45, cy, 28, 0, Math.PI * 2);
            ctx.fillStyle = '#FFF';
            ctx.fill();
            ctx.strokeStyle = '#00B894';
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(cx + 45, cy, 28, 0, Math.PI * 2);
            ctx.fillStyle = '#FFF';
            ctx.fill();
            ctx.strokeStyle = '#FF7675';
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(cx - 45, cy, 7, 0, Math.PI * 2);
            ctx.fillStyle = CONFIG.colors.strawberry;
            ctx.fill();
            ctx.font = 'bold 12px Inter';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#00B894';
            ctx.fillText('OK', cx - 45, cy + 45);
            ctx.fillStyle = '#FF7675';
            ctx.fillText('X', cx + 45, cy + 45);
        } else if (type === 'empty') {
            ctx.beginPath();
            ctx.arc(cx, cy, 28, 0, Math.PI * 2);
            ctx.fillStyle = '#FFF';
            ctx.fill();
            ctx.strokeStyle = '#FDCB6E';
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.font = 'bold 11px Inter';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#FDCB6E';
            ctx.fillText('EMPTY', cx, cy + 45);
        } else if (type === 'complete') {
            const colors = ['strawberry', 'matcha'];
            colors.forEach((color, i) => {
                const x = cx - 40 + i * 80;
                ctx.beginPath();
                ctx.arc(x, cy, 24, 0, Math.PI * 2);
                ctx.fillStyle = '#FFF';
                ctx.fill();
                ctx.strokeStyle = CONFIG.colors[color];
                ctx.lineWidth = 3;
                ctx.stroke();
                for (let j = 0; j < 6; j++) {
                    const angle = (j * 60 - 90) * Math.PI / 180;
                    ctx.beginPath();
                    ctx.arc(x + Math.cos(angle) * 9, cy + Math.sin(angle) * 9, 5, 0, Math.PI * 2);
                    ctx.fillStyle = CONFIG.colors[color];
                    ctx.fill();
                }
            });
            ctx.font = '20px sans-serif';
            ctx.fillText('OK!', cx, cy + 45);
        } else if (type === 'goal') {
            const colors = ['strawberry', 'matcha', 'blueberry', 'chocolate'];
            colors.forEach((color, i) => {
                const col = i % 2;
                const row = Math.floor(i / 2);
                const x = cx - 35 + col * 70;
                const y = cy - 20 + row * 40;
                ctx.beginPath();
                ctx.arc(x, y, 20, 0, Math.PI * 2);
                ctx.fillStyle = '#FFF';
                ctx.fill();
                ctx.strokeStyle = CONFIG.colors[color];
                ctx.lineWidth = 2;
                ctx.stroke();
            });
            ctx.font = 'bold 14px Inter';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#6C5CE7';
            ctx.fillText('Sort all colors!', cx, cy + 40);
        }
    }

    document.getElementById('tutorial-next-btn').onclick = () => {
        if (tutorialStep < tutorialSteps.length - 1) {
            tutorialStep++;
            updateTutorialContent();
        } else {
            document.getElementById('tutorial-modal').classList.remove('active');
            localStorage.setItem('cakeSortTutorial', 'true');
        }
    };

    document.getElementById('tutorial-skip-btn').onclick = () => {
        document.getElementById('tutorial-modal').classList.remove('active');
        localStorage.setItem('cakeSortTutorial', 'true');
    };

    if (!localStorage.getItem('cakeSortTutorial')) {
        showTutorial();
    }
    
    initGame();
    