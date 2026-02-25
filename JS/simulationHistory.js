document.addEventListener("DOMContentLoaded", function () {
    const simulationsList = document.querySelector('.simulations-list');
    
    // Load and display simulations
    function loadSimulations() {
        let simulations = [];
        try {
            const saved = localStorage.getItem("simulationHistory");
            if (saved) {
                simulations = JSON.parse(saved);
            }
        } catch(e) {
            console.error("Error loading simulation history", e);
        }

        // Clear existing cards
        simulationsList.innerHTML = "";

        if (simulations.length === 0) {
            simulationsList.innerHTML = `
                <div style="text-align: center; padding: 40px; color: #aaa;">
                    <p style="font-size: 1.2rem;">No previous simulations found.</p>
                    <p style="margin-top: 10px;">Complete a simulation to see your results here.</p>
                </div>
            `;
            return;
        }

        // Calculate average monthly cost for comparison
        const avgMonthlyCost = simulations.length > 0 
            ? simulations.reduce((sum, sim) => sum + (sim.bestMonthlyCost || 0), 0) / simulations.length 
            : 0;

        // Create a card for each simulation
        simulations.forEach((sim, index) => {
            const card = createSimulationCard(sim, index, avgMonthlyCost);
            simulationsList.appendChild(card);
        });
    }

    function createSimulationCard(sim, index, avgMonthlyCost) {
        const card = document.createElement('div');
        card.className = 'simulation-card';
        card.dataset.simulationId = sim.id;

        // Format date
        const date = new Date(sim.timestamp);
        const dateStr = date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        // Get simulation name and icon
        const simulationName = sim.name || `Simulation #${index + 1}`;
        const simulationIcon = sim.icon || '🏠';

        // Calculate percentage difference from average
        const monthlyCost = sim.bestMonthlyCost || 0;
        let percentageDiff = 0;
        let comparisonIcon = '😊';
        let comparisonText = '';
        
        if (avgMonthlyCost > 0 && monthlyCost > 0) {
            percentageDiff = ((monthlyCost - avgMonthlyCost) / avgMonthlyCost) * 100;
            if (percentageDiff > 0) {
                comparisonIcon = '😢';
                comparisonText = `You are using on average +${percentageDiff.toFixed(0)}% than other simulations!`;
            } else if (percentageDiff < 0) {
                comparisonIcon = '😊';
                comparisonText = `You are using on average ${Math.abs(percentageDiff).toFixed(0)}% less than other simulations!`;
            } else {
                comparisonText = 'You are using the average amount.';
            }
        }

        card.innerHTML = `
            <div class="card-title">
                <span class="simulation-name" data-sim-id="${sim.id}">${simulationName}</span>
                <span class="edit-name-btn" onclick="editSimulationName('${sim.id}')" title="Edit name">✏️</span>
            </div>
            <div class="card-body">
                <div class="icon-container">
                    <div class="house-icon" data-sim-id="${sim.id}">${simulationIcon}</div>
                    <span class="icon-dropdown-btn" onclick="toggleIconPicker('${sim.id}')" title="Change icon">▼</span>
                    <div class="icon-picker" id="icon-picker-${sim.id}">
                        <div class="icon-grid">
                            <span class="icon-option" onclick="changeSimulationIcon('${sim.id}', '🏠')">🏠</span>
                            <span class="icon-option" onclick="changeSimulationIcon('${sim.id}', '🏡')">🏡</span>
                            <span class="icon-option" onclick="changeSimulationIcon('${sim.id}', '🏢')">🏢</span>
                            <span class="icon-option" onclick="changeSimulationIcon('${sim.id}', '🏭')">🏭</span>
                            <span class="icon-option" onclick="changeSimulationIcon('${sim.id}', '⚡')">⚡</span>
                            <span class="icon-option" onclick="changeSimulationIcon('${sim.id}', '💡')">💡</span>
                            <span class="icon-option" onclick="changeSimulationIcon('${sim.id}', '🔌')">🔌</span>
                            <span class="icon-option" onclick="changeSimulationIcon('${sim.id}', '🌱')">🌱</span>
                            <span class="icon-option" onclick="changeSimulationIcon('${sim.id}', '🌍')">🌍</span>
                            <span class="icon-option" onclick="changeSimulationIcon('${sim.id}', '📊')">📊</span>
                            <span class="icon-option" onclick="changeSimulationIcon('${sim.id}', '💰')">💰</span>
                            <span class="icon-option" onclick="changeSimulationIcon('${sim.id}', '📈')">📈</span>
                            <span class="icon-option" onclick="changeSimulationIcon('${sim.id}', '🔋')">🔋</span>
                            <span class="icon-option" onclick="changeSimulationIcon('${sim.id}', '🌞')">🌞</span>
                            <span class="icon-option" onclick="changeSimulationIcon('${sim.id}', '❄️')">❄️</span>
                            <span class="icon-option" onclick="changeSimulationIcon('${sim.id}', '🏆')">🏆</span>
                        </div>
                    </div>
                </div>
                <div class="info-boxes">
                    <div class="monthly-cost">Monthly cost: <strong>${monthlyCost.toFixed(2)}€</strong></div>
                    <div class="simulation-date" style="font-size: 0.85rem; color: #888; text-align: center; margin-top: 5px;">${dateStr}</div>
                    <div class="peak-power-info" style="font-size: 0.85rem; color: #888; text-align: center; margin-top: 5px;">Peak: ${sim.peakPower} kVA</div>
                    <button class="infographics-btn" onclick="viewSimulationDetails('${sim.id}')">See infographics</button>
                </div>
                <div class="tariff-list">
                    ${createTariffList(sim.tariffDetails || [])}
                </div>
                <div class="usage-consumption-container">
                    <div class="usage-text">
                        <span class="sad-icon">${comparisonIcon}</span>
                        <span>${comparisonText || 'No comparison available.'}</span>
                    </div>
                    <div class="consumption-text">
                        Average monthly consumption: <strong>${(sim.avgMonthlyConsumption || 0).toFixed(1)} kWh</strong>
                    </div>
                </div>
            </div>
            <div class="trash-icon" onclick="deleteSimulation('${sim.id}')">
                <span class="trash-emoji">🗑️</span>
                <span class="trash-text">Delete</span>
            </div>
        `;

        return card;
    }

    function createTariffList(tariffDetails) {
        if (!tariffDetails || tariffDetails.length === 0) {
            return '<div style="text-align: center; color: #888; padding: 10px;">No tariff data available</div>';
        }

        return tariffDetails.map(tariff => {
            const avgPrice = (tariff.summerPrice * 5 + tariff.winterPrice * 7) / 12;
            return `
                <div class="tariff-item">
                    <span class="tariff-name">${tariff.name}</span>
                    <span class="price-value">${avgPrice.toFixed(2)}€</span>
                </div>
            `;
        }).join('');
    }

    function createChart(canvas, data, labels) {
        if (!canvas || !data || data.length === 0) return;

        const ctx = canvas.getContext('2d');
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels.length > 0 ? labels : data.map((_, i) => `Plan ${i + 1}`),
                datasets: [{
                    label: 'Energy usage (€)',
                    data: data,
                    borderColor: '#ffd700',
                    backgroundColor: 'rgba(255, 215, 0, 0.2)',
                    fill: true,
                    tension: 0.3,
                    borderWidth: 2,
                    pointRadius: 3,
                    pointBackgroundColor: '#ffd700',
                    pointBorderColor: '#ffd700'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: {
                        ticks: { 
                            display: false,
                            color: 'rgba(255,255,255,0.5)'
                        },
                        grid: { 
                            color: 'rgba(255,255,255,0.1)',
                            display: false
                        }
                    },
                    y: {
                        ticks: { 
                            display: false,
                            color: 'rgba(255,255,255,0.5)'
                        },
                        grid: { 
                            color: 'rgba(255,255,255,0.1)'
                        }
                    }
                }
            }
        });
    }

    // Edit simulation name function
    window.editSimulationName = function(simulationId) {
        const nameElement = document.querySelector(`.simulation-name[data-sim-id="${simulationId}"]`);
        if (!nameElement) return;

        const currentName = nameElement.textContent;
        const newName = prompt('Enter simulation name:', currentName);
        
        if (newName !== null && newName.trim() !== '') {
            updateSimulationProperty(simulationId, 'name', newName.trim());
            nameElement.textContent = newName.trim();
        }
    };

    // Toggle icon picker function
    window.toggleIconPicker = function(simulationId) {
        // Close all other pickers
        document.querySelectorAll('.icon-picker').forEach(picker => {
            if (picker.id !== `icon-picker-${simulationId}`) {
                picker.classList.remove('show');
            }
        });

        // Toggle current picker
        const picker = document.getElementById(`icon-picker-${simulationId}`);
        if (picker) {
            picker.classList.toggle('show');
        }
    };

    // Change simulation icon function
    window.changeSimulationIcon = function(simulationId, icon) {
        const iconElement = document.querySelector(`.house-icon[data-sim-id="${simulationId}"]`);
        if (iconElement) {
            iconElement.textContent = icon;
            updateSimulationProperty(simulationId, 'icon', icon);
        }

        // Close the picker
        const picker = document.getElementById(`icon-picker-${simulationId}`);
        if (picker) {
            picker.classList.remove('show');
        }
    };

    // Update simulation property in localStorage
    function updateSimulationProperty(simulationId, property, value) {
        let simulations = [];
        try {
            const saved = localStorage.getItem("simulationHistory");
            if (saved) {
                simulations = JSON.parse(saved);
            }
        } catch(e) {
            console.error("Error loading simulation history", e);
            return;
        }

        const simulation = simulations.find(sim => sim.id === simulationId);
        if (simulation) {
            simulation[property] = value;
            localStorage.setItem("simulationHistory", JSON.stringify(simulations));
        }
    }

    // Close icon pickers when clicking outside
    document.addEventListener('click', function(event) {
        if (!event.target.closest('.icon-container')) {
            document.querySelectorAll('.icon-picker').forEach(picker => {
                picker.classList.remove('show');
            });
        }
    });

    // Delete simulation function
    window.deleteSimulation = function(simulationId) {
        if (!confirm('Are you sure you want to delete this simulation?')) {
            return;
        }

        let simulations = [];
        try {
            const saved = localStorage.getItem("simulationHistory");
            if (saved) {
                simulations = JSON.parse(saved);
            }
        } catch(e) {
            console.error("Error loading simulation history", e);
        }

        simulations = simulations.filter(sim => sim.id !== simulationId);
        localStorage.setItem("simulationHistory", JSON.stringify(simulations));

        // Reload the list
        loadSimulations();
    };

    // View simulation details function
    window.viewSimulationDetails = function(simulationId) {
        // Load the simulation history
        let simulations = [];
        try {
            const saved = localStorage.getItem("simulationHistory");
            if (saved) {
                simulations = JSON.parse(saved);
            }
        } catch(e) {
            console.error("Error loading simulation history", e);
            return;
        }

        // Find the simulation
        const simulation = simulations.find(sim => sim.id === simulationId);
        if (!simulation || !simulation.config) {
            alert('Simulation data not found!');
            return;
        }

        // Restore the simulation configuration to localStorage
        // This is what results.js reads to calculate the bill
        localStorage.setItem("simulationConfig", JSON.stringify(simulation.config));

        // Store the simulation ID so we can track which one is being viewed
        localStorage.setItem("viewingSimulationId", simulationId);

        // Navigate to results page
        window.location.href = "results.html";
    };

    // Load simulations on page load
    loadSimulations();
});

