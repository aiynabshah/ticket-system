// ============ DOM ELEMENTS ============
const navItems = document.querySelectorAll('.nav-item');
const sections = document.querySelectorAll('.section');
const pageTitle = document.getElementById('page-title');
const ticketForm = document.getElementById('ticketForm');
const filterBtns = document.querySelectorAll('.filter-btn');
const modal = document.getElementById('ticketModal');
const closeBtn = document.querySelector('.close');
const menuToggle = document.querySelector('.menu-toggle');
const sidebar = document.querySelector('.sidebar');

// ============ NAVIGATION ============
navItems.forEach(item => {
    item.addEventListener('click', function(e) {
        e.preventDefault();
        
        // Remove active class from all nav items
        navItems.forEach(nav => nav.classList.remove('active'));
        this.classList.add('active');
        
        // Get the section to display
        const sectionId = this.getAttribute('data-section');
        
        // Hide all sections
        sections.forEach(section => section.classList.remove('active'));
        
        // Show the target section
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.add('active');
            pageTitle.textContent = this.textContent.trim();
        }
        
        // Close sidebar on mobile after clicking
        if (window.innerWidth <= 768) {
            sidebar.style.display = 'none';
        }
    });
});

// ============ MOBILE MENU TOGGLE ============
menuToggle.addEventListener('click', function() {
    if (sidebar.style.display === 'none' || sidebar.style.display === '') {
        sidebar.style.display = 'flex';
    } else {
        sidebar.style.display = 'none';
    }
});

// Close sidebar when clicking outside on mobile
document.addEventListener('click', function(e) {
    if (window.innerWidth <= 768) {
        if (!e.target.closest('.sidebar') && !e.target.closest('.menu-toggle')) {
            sidebar.style.display = 'none';
        }
    }
});

// ============ TICKET FORM HANDLING ============
ticketForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const title = document.getElementById('title').value;
    const category = document.getElementById('category').value;
    const priority = document.getElementById('priority').value;
    const description = document.getElementById('description').value;
    
    // Create ticket object
    const newTicket = {
        id: `TKT-${String(Math.floor(Math.random() * 10000)).padStart(3, '0')}`,
        title: title,
        category: category,
        priority: priority,
        description: description,
        created: new Date().toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        }),
        status: 'open',
        progress: 0
    };
    
    // Save to localStorage
    saveTicket(newTicket);
    
    // Show success message
    showNotification('Ticket created successfully!', 'success');
    
    // Reset form
    ticketForm.reset();
});

// ============ LOCAL STORAGE FUNCTIONS ============
function saveTicket(ticket) {
    let tickets = JSON.parse(localStorage.getItem('tickets')) || [];
    tickets.push(ticket);
    localStorage.setItem('tickets', JSON.stringify(tickets));
    
    // Add to UI
    addTicketToDisplay(ticket);
}

function getTickets() {
    return JSON.parse(localStorage.getItem('tickets')) || [];
}

function addTicketToDisplay(ticket) {
    const ticketsContainer = document.querySelector('.tickets-container');
    const ticketCard = createTicketCard(ticket);
    ticketsContainer.insertBefore(ticketCard, ticketsContainer.firstChild);
}

function createTicketCard(ticket) {
    const card = document.createElement('div');
    card.className = 'ticket-card';
    card.innerHTML = `
        <div class="ticket-card-header">
            <h3>${ticket.id} | ${ticket.title}</h3>
            <span class="priority-badge ${ticket.priority}">${capitalizeFirst(ticket.priority)}</span>
        </div>
        <p class="ticket-description">${ticket.description}</p>
        <div class="ticket-meta-info">
            <span>📅 Created: ${ticket.created}</span>
            <span>👤 Assigned: Support Team</span>
            <span>⏱️ Updated: Just now</span>
        </div>
        <div class="ticket-progress">
            <p>Progress: ${ticket.progress}%</p>
            <div class="progress-bar">
                <div class="progress" style="width: ${ticket.progress}%;"></div>
            </div>
        </div>
        <div class="ticket-actions">
            <button class="btn btn-small btn-primary">View Details</button>
            <button class="btn btn-small btn-secondary">Add Comment</button>
        </div>
    `;
    
    // Add click event to View Details button
    card.querySelector('.btn-primary').addEventListener('click', function() {
        showTicketModal(ticket);
    });
    
    return card;
}

// ============ FILTER FUNCTIONALITY ============
filterBtns.forEach(btn => {
    btn.addEventListener('click', function() {
        // Remove active class from all filter buttons
        filterBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        
        const filter = this.getAttribute('data-filter');
        filterTickets(filter);
    });
});

function filterTickets(filter) {
    const tickets = document.querySelectorAll('.ticket-card');
    
    tickets.forEach(ticket => {
        if (filter === 'all') {
            ticket.style.display = 'block';
        } else {
            // You can add more filtering logic here
            ticket.style.display = 'block';
        }
    });
}

// ============ MODAL FUNCTIONALITY ============
closeBtn.addEventListener('click', function() {
    modal.style.display = 'none';
});

window.addEventListener('click', function(event) {
    if (event.target === modal) {
        modal.style.display = 'none';
    }
});

function showTicketModal(ticket) {
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = `
        <div style="margin-top: 20px;">
            <h3 style="margin-bottom: 10px;">${ticket.id} - ${ticket.title}</h3>
            <div style="display: grid; gap: 15px;">
                <div>
                    <strong>Category:</strong> ${capitalizeFirst(ticket.category)}
                </div>
                <div>
                    <strong>Priority:</strong> <span class="priority-badge ${ticket.priority}">${capitalizeFirst(ticket.priority)}</span>
                </div>
                <div>
                    <strong>Status:</strong> ${capitalizeFirst(ticket.status)}
                </div>
                <div>
                    <strong>Created:</strong> ${ticket.created}
                </div>
                <div>
                    <strong>Description:</strong>
                    <p style="margin-top: 8px; color: #6b7280;">${ticket.description}</p>
                </div>
                <div>
                    <strong>Progress:</strong>
                    <div class="progress-bar" style="margin-top: 8px;">
                        <div class="progress" style="width: ${ticket.progress}%;"></div>
                    </div>
                </div>
            </div>
            <div style="margin-top: 20px; display: flex; gap: 10px;">
                <button class="btn btn-primary" onclick="goToComments('${ticket.id}')">Add Comment</button>
                <button class="btn btn-secondary" onclick="closeTicketModal()">Close</button>
            </div>
        </div>
    `;
    modal.style.display = 'block';
}

function closeTicketModal() {
    modal.style.display = 'none';
}

function goToComments(ticketId) {
    modal.style.display = 'none';
    showNotification('Comment feature would open here for ' + ticketId, 'info');
}

// ============ SEARCH FUNCTIONALITY ============
const searchBar = document.querySelector('.search-bar input');
searchBar.addEventListener('keyup', function(e) {
    const searchTerm = e.target.value.toLowerCase();
    const tickets = document.querySelectorAll('.ticket-card');
    
    tickets.forEach(ticket => {
        const text = ticket.textContent.toLowerCase();
        if (text.includes(searchTerm)) {
            ticket.style.display = 'block';
        } else {
            ticket.style.display = 'none';
        }
    });
});

// ============ FILE UPLOAD ============
const fileUpload = document.querySelector('.file-upload');
const fileInput = document.getElementById('attachment');

fileUpload.addEventListener('click', function() {
    fileInput.click();
});

fileInput.addEventListener('change', function(e) {
    if (e.target.files.length > 0) {
        const fileName = e.target.files[0].name;
        document.querySelector('.file-upload span').textContent = `📎 ${fileName}`;
    }
});

// ============ NOTIFICATION SYSTEM ============
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 15px 20px;
        background-color: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 9999;
        animation: slideInRight 0.3s ease-out;
        font-weight: 500;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(function() {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(function() {
            notification.remove();
        }, 300);
    }, 3000);
}

// ============ ANIMATIONS ============
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ============ UTILITY FUNCTIONS ============
function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// ============ NOTIFICATION BELL ============
const notificationBtn = document.querySelector('.notification-btn');
notificationBtn.addEventListener('click', function() {
    showNotification('You have 3 new notifications', 'info');
});

// ============ THEME TOGGLE (SETTINGS) ============
const themeSelect = document.getElementById('theme');
if (themeSelect) {
    themeSelect.addEventListener('change', function(e) {
        const theme = e.target.value;
        localStorage.setItem('theme', theme);
        applyTheme(theme);
        showNotification(`Theme changed to ${theme}`, 'success');
    });
}

function applyTheme(theme) {
    const root = document.documentElement;
    if (theme === 'dark') {
        root.style.filter = 'invert(1) hue-rotate(180deg)';
    } else if (theme === 'light') {
        root.style.filter = 'none';
    }
}

// Load saved theme on page load
const savedTheme = localStorage.getItem('theme') || 'light';
applyTheme(savedTheme);

// ============ LANGUAGE SUPPORT ============
const languageSelect = document.getElementById('language');
if (languageSelect) {
    languageSelect.addEventListener('change', function(e) {
        const lang = e.target.value;
        localStorage.setItem('language', lang);
        showNotification(`Language changed to ${e.target.options[e.target.selectedIndex].text}`, 'success');
    });
}

// ============ PAGE LOAD FUNCTIONALITY ============
document.addEventListener('DOMContentLoaded', function() {
    // Load stored tickets on page load
    const storedTickets = getTickets();
    console.log('Loaded tickets:', storedTickets);
    
    // Add dynamic event listeners to ticket action buttons
    document.addEventListener('click', function(e) {
        if (e.target.closest('.btn-primary') && e.target.closest('.ticket-card')) {
            // This is handled by createTicketCard
        }
        if (e.target.closest('.btn-secondary') && e.target.closest('.ticket-card')) {
            showNotification('Comment section would open here', 'info');
        }
    });
});

// ============ RESPONSIVE HANDLING ============
window.addEventListener('resize', function() {
    if (window.innerWidth > 768) {
        sidebar.style.display = 'flex';
    }
});

// ============ LOGOUT HANDLER ============
document.addEventListener('click', function(e) {
    if (e.target.textContent.includes('Logout')) {
        if (confirm('Are you sure you want to logout?')) {
            showNotification('Logging out...', 'info');
            setTimeout(function() {
                alert('Logout functionality would redirect to login page');
            }, 500);
        }
    }
});

// ============ PASSWORD CHANGE HANDLER ============
document.addEventListener('click', function(e) {
    if (e.target.textContent.includes('Change Password')) {
        showNotification('Password change would open in a modal', 'info');
    }
});

// ============ INITIAL SETUP ============
console.log('Ticket System Dashboard loaded successfully!');
console.log('Features: Navigation, Ticket Creation, Filtering, Storage, Notifications');
