        const technologies = {
            linguagens: [
                "JavaScript", "Python", "Java", "C#", "PHP", "Ruby", "Go", "Rust", 
                "Swift", "Kotlin", "TypeScript", "Scala", "Perl", "R", "Dart"
            ],
            frameworks: [
                "React", "Angular", "Vue.js", "Django", "Spring", "Laravel", "Express.js", 
                "Ruby on Rails", "Flask", "ASP.NET", "Flutter", "React Native", "jQuery", 
                "Bootstrap", "Svelte"
            ],
            bdRelacional: [
                "MySQL", "PostgreSQL", "Oracle", "SQL Server", "SQLite", "MariaDB", 
                "DB2", "Firebird", "CockroachDB", "Amazon RDS"
            ],
            bdNaoRelacional: [
                "MongoDB", "Redis", "Cassandra", "Couchbase", "DynamoDB", "Neo4j", 
                "Firestore", "Elasticsearch", "Cosmos DB", "RavenDB"
            ]
        };

        // Elementos do DOM
        const itemsContainer = document.getElementById('items-container');
        const scoreElement = document.getElementById('score-value');
        const resetButton = document.getElementById('reset-btn');
        const levelButtons = document.querySelectorAll('.level-btn');
        const categories = document.querySelectorAll('.category');

        // Estado do jogo
        let score = 100;
        let currentLevel = 'easy';
        let items = [];
        let draggedItem = null;

        // Inicialização do jogo
        function initGame() {
            setupEventListeners();
            generateItems();
            updateScore();
        }

        // Configura os event listeners
        function setupEventListeners() {
            // Eventos de drag and drop
            document.addEventListener('dragstart', handleDragStart);
            document.addEventListener('dragend', handleDragEnd);
            
            categories.forEach(category => {
                category.addEventListener('dragover', handleDragOver);
                category.addEventListener('dragenter', handleDragEnter);
                category.addEventListener('dragleave', handleDragLeave);
                category.addEventListener('drop', handleDrop);
            });
            
            // Botões de nível
            levelButtons.forEach(button => {
                button.addEventListener('click', () => {
                    levelButtons.forEach(btn => btn.classList.remove('active'));
                    button.classList.add('active');
                    currentLevel = button.dataset.level;
                    resetGame();
                });
            });
            
            // Botão de reset
            resetButton.addEventListener('click', resetGame);
        }

        // Gera os itens baseados no nível selecionado
        function generateItems() {
            itemsContainer.innerHTML = '';
            items = [];
            
            // Determina quantos itens usar baseado no nível
            let itemCount;
            switch(currentLevel) {
                case 'easy':
                    itemCount = 8;
                    break;
                case 'medium':
                    itemCount = 15;
                    break;
                case 'hard':
                    itemCount = 25;
                    break;
            }
            
            // Seleciona aleatoriamente itens de todas as categorias
            const allItems = [];
            Object.keys(technologies).forEach(category => {
                technologies[category].forEach(item => {
                    allItems.push({ name: item, category });
                });
            });
            
            // Embaralha os itens
            const shuffledItems = allItems.sort(() => 0.5 - Math.random());
            
            // Pega os primeiros N itens
            items = shuffledItems.slice(0, itemCount);
            
            // Cria os elementos dos itens
            items.forEach(item => {
                const itemElement = document.createElement('div');
                itemElement.className = 'item';
                itemElement.textContent = item.name;
                itemElement.draggable = true;
                itemElement.dataset.name = item.name;
                itemElement.dataset.category = item.category;
                
                // Adiciona event listeners específicos para cada item
                itemElement.addEventListener('dragstart', handleDragStart);
                itemElement.addEventListener('dragend', handleDragEnd);
                
                itemsContainer.appendChild(itemElement);
            });
        }

        // Manipuladores de eventos de drag and drop
        function handleDragStart(e) {
            draggedItem = e.target;
            e.target.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', e.target.dataset.name);
            
            // Adiciona um pequeno delay para garantir que a classe seja aplicada
            setTimeout(() => {
                e.target.style.opacity = '0.4';
            }, 0);
        }

        function handleDragEnd(e) {
            e.target.classList.remove('dragging');
            e.target.style.opacity = '1';
            categories.forEach(category => {
                category.classList.remove('drop-zone');
            });
        }

        function handleDragOver(e) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            return false;
        }

        function handleDragEnter(e) {
            e.preventDefault();
            // Verifica se o elemento é uma categoria ou está dentro dela
            const category = e.target.closest('.category');
            if (category && draggedItem) {
                category.classList.add('drop-zone');
            }
        }

        function handleDragLeave(e) {
            // Verifica se estamos saindo da categoria
            const category = e.target.closest('.category');
            const relatedTarget = e.relatedTarget ? e.relatedTarget.closest('.category') : null;
            
            if (category && !category.contains(relatedTarget)) {
                category.classList.remove('drop-zone');
            }
        }

        function handleDrop(e) {
            e.preventDefault();
            e.stopPropagation();
            
            // Encontra a categoria mais próxima
            const category = e.target.closest('.category');
            if (!category || !draggedItem) return;
            
            category.classList.remove('drop-zone');
            
            const itemName = draggedItem.dataset.name;
            const correctCategory = draggedItem.dataset.category;
            const targetCategory = category.dataset.category;
            
            console.log(`Item: ${itemName}, Categoria Correta: ${correctCategory}, Categoria Alvo: ${targetCategory}`);
            
            // Verifica se o item foi colocado na categoria correta
            if (targetCategory === correctCategory) {
                // Acerto
                handleCorrectDrop(category, itemName);
            } else {
                // Erro
                handleWrongDrop(category);
            }
            
            return false;
        }

        function handleCorrectDrop(category, itemName) {
            category.classList.add('correct');
            createParticles(category);
            playCorrectSound();
            
            // Move o item para a categoria
            const categoryItems = category.querySelector('.category-items');
            const newItem = document.createElement('div');
            newItem.className = 'item';
            newItem.textContent = itemName;
            newItem.style.transform = 'scale(0.9)';
            newItem.style.cursor = 'default';
            newItem.style.opacity = '0.8';
            newItem.draggable = false;
            categoryItems.appendChild(newItem);
            
            // Remove o item da área de itens
            draggedItem.remove();
            draggedItem = null;
            
            // Remove a classe de correto após animação
            setTimeout(() => category.classList.remove('correct'), 1000);
            
            // Verifica se o jogo acabou
            checkGameCompletion();
        }

        function handleWrongDrop(category) {
            category.classList.add('wrong');
            playWrongSound();
            
            // Reduz a pontuação
            score = Math.max(0, score - 5);
            updateScore();
            
            // Remove a classe de erro após animação
            setTimeout(() => category.classList.remove('wrong'), 1000);
        }

        // Cria partículas para feedback visual
        function createParticles(element) {
            const rect = element.getBoundingClientRect();
            const particles = document.createElement('div');
            particles.className = 'particles';
            
            for (let i = 0; i < 12; i++) {
                const particle = document.createElement('div');
                particle.className = 'particle';
                
                // Posição aleatória dentro do elemento
                const x = Math.random() * rect.width;
                const y = Math.random() * rect.height;
                
                // Direção aleatória
                const angle = Math.random() * Math.PI * 2;
                const distance = 30 + Math.random() * 50;
                const tx = Math.cos(angle) * distance;
                const ty = Math.sin(angle) * distance;
                
                particle.style.left = `${x}px`;
                particle.style.top = `${y}px`;
                particle.style.setProperty('--tx', `${tx}px`);
                particle.style.setProperty('--ty', `${ty}px`);
                
                particles.appendChild(particle);
            }
            
            element.appendChild(particles);
            
            // Remove as partículas após a animação
            setTimeout(() => {
                particles.remove();
            }, 1000);
        }

        // Toca som de acerto
        function playCorrectSound() {
            try {
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                oscillator.frequency.value = 523.25;
                oscillator.type = 'sine';
                
                gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
                
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.5);
            } catch (error) {
                console.log('Audio não suportado');
            }
        }

        // Toca som de erro
        function playWrongSound() {
            try {
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                oscillator.frequency.value = 220;
                oscillator.type = 'sawtooth';
                
                gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
                
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.5);
            } catch (error) {
                console.log('Audio não suportado');
            }
        }

        // Atualiza a exibição da pontuação
        function updateScore() {
            scoreElement.textContent = score;
        }

        // Verifica se o jogo foi completado
        function checkGameCompletion() {
            const remainingItems = document.querySelectorAll('#items-container .item');
            
            if (remainingItems.length === 0) {
                // Jogo completo
                setTimeout(() => {
                    Swal.fire({
                        title: 'Parabéns! 🎉',
                        text: `Você completou o desafio com ${score} pontos!`,
                        icon: 'success',
                        confirmButtonText: 'Jogar Novamente',
                        background: '#1e293b',
                        color: '#f8fafc',
                        confirmButtonColor: '#6366f1'
                    }).then(() => {
                        resetGame();
                    });
                }, 800);
            }
        }

        // Reinicia o jogo
        function resetGame() {
            score = 100;
            updateScore();
            generateItems();
            
            // Limpa os itens das categorias
            document.querySelectorAll('.category-items').forEach(container => {
                container.innerHTML = '';
            });
        }

        // Inicializa o jogo quando a página carrega
        window.addEventListener('DOMContentLoaded', initGame);
