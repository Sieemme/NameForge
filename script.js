document.addEventListener('DOMContentLoaded', () => {
    const baseNameInput = document.getElementById('baseName');
    const generateBtn = document.getElementById('generateBtn');
    
    // Checkboxes
    const optDoubleLetters = document.getElementById('optDoubleLetters');
    const optSwaps = document.getElementById('optSwaps');
    const optLeetspeak = document.getElementById('optLeetspeak');
    const optPrefixSuffix = document.getElementById('optPrefixSuffix');
    const optNumbers = document.getElementById('optNumbers');
    
    // Subtle Advanced Checkboxes
    const optXBorders = document.getElementById('optXBorders');
    const optUnderscores = document.getElementById('optUnderscores');
    const optStretch = document.getElementById('optStretch');
    const optPhonetic = document.getElementById('optPhonetic');
    const optShortPrefix = document.getElementById('optShortPrefix');
    const optAllCaps = document.getElementById('optAllCaps');
    
    // UI Elements
    const progressContainer = document.getElementById('progressContainer');
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    const resultsGrid = document.getElementById('resultsGrid');
    const resultsCount = document.getElementById('resultsCount');
    
    const TWITCH_GQL_URL = 'https://gql.twitch.tv/gql';
    const TWITCH_CLIENT_ID = 'kimne78kx3ncx6brgo4mv6wki5h1ko';
    
    let isChecking = false;

    // Generators
    const generateNames = (baseName) => {
        let names = new Set([baseName.toLowerCase()]);
        
        // Always include basic cleanup
        const cleanBase = baseName.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
        if (cleanBase !== baseName.toLowerCase()) names.add(cleanBase);

        const currentNames = Array.from(names);
        
        // 1. Double Letters (e.g. m -> mm, l -> ll)
        if (optDoubleLetters.checked) {
            currentNames.forEach(name => {
                for (let i = 0; i < name.length; i++) {
                    const char = name[i];
                    if (/[a-z]/.test(char)) {
                        names.add(name.slice(0, i) + char + char + name.slice(i + 1));
                    }
                }
            });
        }

        // 2. Character Swaps (i -> y, s -> z, c -> k, i -> l)
        if (optSwaps.checked) {
            const swaps = [['i', 'y'], ['y', 'i'], ['s', 'z'], ['c', 'k'], ['i', 'l'], ['l', 'i']];
            Array.from(names).forEach(name => {
                for (const [find, replace] of swaps) {
                    if (name.includes(find)) {
                        names.add(name.replace(new RegExp(find, 'g'), replace));
                        names.add(name.replace(find, replace)); // Just first occurence
                    }
                }
            });
        }

        // 3. Leetspeak
        if (optLeetspeak.checked) {
            const leet = { 'a': '4', 'e': '3', 'i': '1', 'o': '0', 's': '5', 't': '7' };
            Array.from(names).forEach(name => {
                for (const [find, replace] of Object.entries(leet)) {
                    if (name.includes(find)) {
                        names.add(name.replace(new RegExp(find, 'g'), replace));
                    }
                }
            });
        }

        // 4. Prefixes and Suffixes
        if (optPrefixSuffix.checked) {
            const prefixes = ['Real', 'The', 'Its', 'Official', 'TV_'];
            const suffixes = ['TV', 'TTV', 'Live', 'Gaming', 'Plays', '_'];
            
            const baseSet = Array.from(names).slice(0, 50); // limit to not explode
            baseSet.forEach(name => {
                prefixes.forEach(p => names.add((p + name).toLowerCase()));
                suffixes.forEach(s => names.add((name + s).toLowerCase()));
            });
        }
        
        // 5. Numbers
        if (optNumbers.checked) {
            const nums = ['1', '99', '69', '420', '007', '123'];
            const baseSet = Array.from(names).slice(0, 50);
            baseSet.forEach(name => {
                nums.forEach(n => names.add(name + n));
            });
        }

        // Filter valid Twitch names (4-25 chars, alphanumeric/underscore, no consecutive underscores)
        let validNames = Array.from(names).filter(name => {
            const validLen = name.length >= 4 && name.length <= 25;
            const validChars = /^[a-z0-9_]+$/.test(name);
            const validUnderscores = !name.startsWith('_') && !name.includes('__');
            return validLen && validChars && validUnderscores;
        });
        names = new Set(validNames);

        // 6. X/Z Borders
        if (optXBorders && optXBorders.checked) {
            const baseSet = Array.from(names).slice(0, 30);
            baseSet.forEach(name => {
                names.add(('x' + name).toLowerCase());
                names.add(('x' + name + 'x').toLowerCase());
                names.add((name + 'x').toLowerCase());
                names.add((name + 'z').toLowerCase());
            });
        }

        // 7. Subtle Underscores
        if (optUnderscores && optUnderscores.checked) {
            const baseSet = Array.from(names).slice(0, 30);
            baseSet.forEach(name => {
                names.add(('_' + name).toLowerCase());
                names.add((name + '_').toLowerCase());
                names.add(('_' + name + '_').toLowerCase());
            });
        }

        // 8. Stretch Ends
        if (optStretch && optStretch.checked) {
            const baseSet = Array.from(names).slice(0, 30);
            baseSet.forEach(name => {
                const lastChar = name.slice(-1);
                const firstChar = name.charAt(0);
                if (/[a-z]/.test(lastChar)) {
                    names.add((name + lastChar).toLowerCase());
                    names.add((name + lastChar + lastChar).toLowerCase());
                }
                if (/[a-z]/.test(firstChar)) {
                    names.add((firstChar + name).toLowerCase());
                }
            });
        }

        // 9. Phonetic Tweaks
        if (optPhonetic && optPhonetic.checked) {
            const phons = { 'f': 'ph', 'ph': 'f', 'c': 'k', 'k': 'c', 'cks': 'x', 'ks': 'x' };
            Array.from(names).forEach(name => {
                for (const [find, replace] of Object.entries(phons)) {
                    if (name.includes(find)) {
                        names.add(name.replace(new RegExp(find, 'g'), replace));
                    }
                }
                if (name.endsWith('s')) names.add(name.slice(0, -1) + 'z');
            });
        }

        // 10. Short Pronouns
        if (optShortPrefix && optShortPrefix.checked) {
            const pronouns = ['im', 'its', 'mr', 'ms', 'the'];
            const baseSet = Array.from(names).slice(0, 30);
            baseSet.forEach(name => {
                pronouns.forEach(p => names.add((p + name).toLowerCase()));
            });
        }

        // Filter valid Twitch names again after advanced generation
        return Array.from(names).filter(name => {
            const validLen = name.length >= 4 && name.length <= 25;
            const validChars = /^[a-z0-9_]+$/.test(name);
            const validUnderscores = !name.startsWith('_') && !name.includes('__');
            return validLen && validChars && validUnderscores;
        });
    };

    const checkAvailability = async (username) => {
        try {
            const response = await fetch(TWITCH_GQL_URL, {
                method: 'POST',
                headers: {
                    'Client-Id': TWITCH_CLIENT_ID
                },
                body: JSON.stringify([{
                    query: `query{user(login:"${username}"){id}}`
                }])
            });
            const data = await response.json();
            // If data.user is null, the username is likely available
            return data[0]?.data?.user === null;
        } catch (error) {
            console.error(`Error checking ${username}:`, error);
            return false;
        }
    };

    const delay = (ms) => new Promise(res => setTimeout(res, ms));

    const createResultCard = (name) => {
        const card = document.createElement('div');
        card.className = 'name-card';
        card.innerHTML = `
            <span class="name-text">${name}</span>
            <button class="copy-btn" title="Copy to clipboard">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                </svg>
            </button>
        `;
        
        const copyBtn = card.querySelector('.copy-btn');
        copyBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(name);
            const originalHTML = copyBtn.innerHTML;
            copyBtn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#00ffa3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
            setTimeout(() => { copyBtn.innerHTML = originalHTML; }, 2000);
        });
        
        return card;
    };

    generateBtn.addEventListener('click', async () => {
        const baseName = baseNameInput.value.trim();
        if (!baseName) {
            alert('Please enter a base gamertag!');
            return;
        }

        if (isChecking) return;
        isChecking = true;
        
        generateBtn.disabled = true;
        generateBtn.textContent = 'Generating & Checking...';
        
        resultsGrid.innerHTML = '';
        resultsCount.textContent = '0';
        progressContainer.classList.remove('hidden');
        
        const variations = generateNames(baseName);
        
        // Handle all caps visual display
        if (optAllCaps && optAllCaps.checked) {
            resultsGrid.style.textTransform = 'uppercase';
        } else {
            resultsGrid.style.textTransform = 'none';
        }
        
        // Limit to max 400 checks to prevent massive browser freezing/bans
        const namesToCheck = variations.slice(0, 400);
        
        let checkedCount = 0;
        let availableCount = 0;
        
        for (let i = 0; i < namesToCheck.length; i++) {
            const name = namesToCheck[i];
            
            // Update progress
            checkedCount++;
            const percent = (checkedCount / namesToCheck.length) * 100;
            progressBar.style.width = `${percent}%`;
            progressText.textContent = `Checking ${checkedCount} / ${namesToCheck.length}`;
            
            const isAvailable = await checkAvailability(name);
            
            if (isAvailable) {
                availableCount++;
                resultsCount.textContent = availableCount;
                resultsGrid.appendChild(createResultCard(name));
            }
            
            // Artificial delay to prevent rate limits
            await delay(150);
        }
        
        if (availableCount === 0) {
            resultsGrid.innerHTML = '<div class="empty-state">No available names found in this batch. Try a different base gamertag or settings!</div>';
        }
        
        generateBtn.disabled = false;
        generateBtn.textContent = 'Generate & Check Availability';
        isChecking = false;
        
        setTimeout(() => {
            progressContainer.classList.add('hidden');
            progressBar.style.width = '0%';
        }, 2000);
    });
    
    // Allow pressing Enter in input
    baseNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') generateBtn.click();
    });
});
