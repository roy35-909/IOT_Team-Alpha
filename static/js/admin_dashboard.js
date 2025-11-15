// Admin Dashboard JavaScript

// ===== NAVIGATION =====
document.addEventListener('DOMContentLoaded', () => {
  initializeNavigation();
  initializeSearch();
  initializeCharts();
  initializeFilters();
  updateLastUpdateTime();
  
  // Update time every minute
  setInterval(updateLastUpdateTime, 60000);
});

function initializeNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      
      // Remove active class from all items
      navItems.forEach(nav => nav.classList.remove('active'));
      
      // Add active class to clicked item
      item.classList.add('active');
      
      // Hide all sections
      document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
      });
      
      // Show target section
      const targetSection = item.getAttribute('data-section');
      document.getElementById(targetSection)?.classList.add('active');
    });
  });
}

// ===== SEARCH FUNCTIONALITY =====
function initializeSearch() {
  // Ride Search
  const rideSearch = document.getElementById('rideSearch');
  if (rideSearch) {
    rideSearch.addEventListener('input', (e) => {
      const searchTerm = e.target.value.toLowerCase();
      filterRides(searchTerm);
    });
  }

  // User Search
  const userSearch = document.getElementById('userSearch');
  if (userSearch) {
    userSearch.addEventListener('input', (e) => {
      const searchTerm = e.target.value.toLowerCase();
      filterUsers(searchTerm);
    });
  }
}

function filterRides(searchTerm) {
  const rows = document.querySelectorAll('#ridesTableBody tr');
  
  rows.forEach(row => {
    const text = row.textContent.toLowerCase();
    row.style.display = text.includes(searchTerm) ? '' : 'none';
  });
}

function filterUsers(searchTerm) {
  const userCards = document.querySelectorAll('.user-card');
  
  userCards.forEach(card => {
    const text = card.textContent.toLowerCase();
    card.style.display = text.includes(searchTerm) ? '' : 'none';
  });
}

// ===== FILTERS =====
function initializeFilters() {
  // Ride Status Filter
  const rideFilter = document.getElementById('rideFilter');
  if (rideFilter) {
    rideFilter.addEventListener('change', (e) => {
      const status = e.target.value;
      const rows = document.querySelectorAll('#ridesTableBody tr');
      
      rows.forEach(row => {
        if (status === 'all' || row.getAttribute('data-status') === status) {
          row.style.display = '';
        } else {
          row.style.display = 'none';
        }
      });
    });
  }

  // Date Filter
  const dateFilter = document.getElementById('dateFilter');
  if (dateFilter) {
    dateFilter.addEventListener('change', (e) => {
      // Reload page with date parameter
      const url = new URL(window.location);
      url.searchParams.set('date', e.target.value);
      window.location.href = url.toString();
    });
  }

  // Role Filter
  const roleFilter = document.getElementById('roleFilter');
  if (roleFilter) {
    roleFilter.addEventListener('change', (e) => {
      const role = e.target.value;
      const userCards = document.querySelectorAll('.user-card');
      
      userCards.forEach(card => {
        if (role === 'all' || card.getAttribute('data-role') === role) {
          card.style.display = '';
        } else {
          card.style.display = 'none';
        }
      });
    });
  }

  // Analytics Time Range
  const analyticsTimeRange = document.getElementById('analyticsTimeRange');
  if (analyticsTimeRange) {
    analyticsTimeRange.addEventListener('change', (e) => {
      const url = new URL(window.location);
      url.searchParams.set('range', e.target.value);
      window.location.href = url.toString();
    });
  }
}

// ===== CHARTS =====
function initializeCharts() {
  // Destinations Chart
  const destinationsCtx = document.getElementById('destinationsChart');
  if (destinationsCtx) {
    new Chart(destinationsCtx, {
      type: 'bar',
      data: {
        labels: window.DESTINATIONS_DATA?.labels || ['Block A', 'Block B', 'Block C', 'Block D', 'Block E'],
        datasets: [{
          label: 'Ride Requests',
          data: window.DESTINATIONS_DATA?.values || [45, 38, 52, 31, 28],
          backgroundColor: [
            'rgba(255, 183, 3, 0.8)',
            'rgba(37, 204, 106, 0.8)',
            'rgba(8, 126, 139, 0.8)',
            'rgba(255, 107, 107, 0.8)',
            'rgba(93, 217, 231, 0.8)'
          ],
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              color: 'rgba(224, 251, 252, 0.7)'
            },
            grid: {
              color: 'rgba(255, 255, 255, 0.1)'
            }
          },
          x: {
            ticks: {
              color: 'rgba(224, 251, 252, 0.7)'
            },
            grid: {
              display: false
            }
          }
        }
      }
    });
  }

  // Trends Chart
  const trendsCtx = document.getElementById('trendsChart');
  if (trendsCtx) {
    new Chart(trendsCtx, {
      type: 'line',
      data: {
        labels: window.TRENDS_DATA?.labels || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Completed Rides',
          data: window.TRENDS_DATA?.values || [12, 19, 15, 25, 22, 30, 28],
          borderColor: '#25CC6A',
          backgroundColor: 'rgba(37, 204, 106, 0.1)',
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#25CC6A',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            display: true,
            labels: {
              color: 'rgba(224, 251, 252, 0.7)'
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              color: 'rgba(224, 251, 252, 0.7)'
            },
            grid: {
              color: 'rgba(255, 255, 255, 0.1)'
            }
          },
          x: {
            ticks: {
              color: 'rgba(224, 251, 252, 0.7)'
            },
            grid: {
              color: 'rgba(255, 255, 255, 0.1)'
            }
          }
        }
      }
    });
  }
}

// ===== MODAL FUNCTIONS =====
function viewRideDetails(rideId) {
  // Fetch ride details via AJAX
  fetch(`/admin/ride/${rideId}/details/`)
    .then(response => response.json())
    .then(data => {
      const content = `
        <div class="detail-row">
          <strong>Ride ID:</strong> ${data.ride_id}
        </div>
        <div class="detail-row">
          <strong>User:</strong> ${data.user_id}
        </div>
        <div class="detail-row">
          <strong>Puller:</strong> ${data.puller || 'Not assigned'}
        </div>
        <div class="detail-row">
          <strong>Pickup:</strong> ${data.pickup_block}
        </div>
        <div class="detail-row">
          <strong>Destination:</strong> ${data.destination_block}
        </div>
        <div class="detail-row">
          <strong>Status:</strong> <span class="status-badge status-${data.status}">${data.status}</span>
        </div>
        <div class="detail-row">
          <strong>Points:</strong> ${data.points}
        </div>
        <div class="detail-row">
          <strong>Created:</strong> ${data.created_at}
        </div>
        ${data.accepted_at ? `<div class="detail-row"><strong>Accepted:</strong> ${data.accepted_at}</div>` : ''}
        ${data.picked_at ? `<div class="detail-row"><strong>Picked:</strong> ${data.picked_at}</div>` : ''}
        ${data.arrived_at ? `<div class="detail-row"><strong>Arrived:</strong> ${data.arrived_at}</div>` : ''}
        ${data.dropped_at ? `<div class="detail-row"><strong>Dropped:</strong> ${data.dropped_at}</div>` : ''}
      `;
      
      document.getElementById('rideDetailsContent').innerHTML = content;
      showModal('rideDetailsModal');
    })
    .catch(error => {
      console.error('Error fetching ride details:', error);
      alert('Failed to load ride details');
    });
}

function adjustPoints(rideId, currentPoints) {
  document.getElementById('pointsRideId').value = rideId;
  document.getElementById('currentPoints').textContent = currentPoints;
  document.getElementById('newPoints').value = currentPoints;
  showModal('pointsModal');
}

function adjustUserPoints(userId, currentPoints) {
  // Similar to adjustPoints but for users
  const modal = document.createElement('div');
  modal.className = 'modal show';
  modal.innerHTML = `
    <div class="modal-content">
      <span class="modal-close" onclick="this.closest('.modal').remove()">&times;</span>
      <h2>Adjust User Points</h2>
      <form method="post" action="/admin/user/${userId}/adjust-points/">
        <input type="hidden" name="csrfmiddlewaretoken" value="${getCookie('csrftoken')}">
        <div class="form-group">
          <label>Current Points: ${currentPoints}</label>
          <input type="number" name="new_points" class="form-input" value="${currentPoints}" required>
        </div>
        <div class="form-group">
          <label>Reason</label>
          <textarea name="reason" class="form-input" rows="3" required></textarea>
        </div>
        <button type="submit" class="btn-primary">Update Points</button>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
}

function viewUserProfile(userId) {
  window.location.href = `/admin/user/${userId}/profile/`;
}

function confirmBanUser(userId, username) {
  document.getElementById('banUserId').value = userId;
  document.getElementById('banUsername').textContent = username;
  showModal('banModal');
}

function showModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('show');
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('show');
  }
}

// Close modal when clicking outside
window.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal')) {
    e.target.classList.remove('show');
  }
});

// ===== REFRESH DASHBOARD =====
function refreshDashboard() {
  const btn = document.querySelector('.btn-refresh');
  btn.disabled = true;
  btn.textContent = '⏳ Refreshing...';
  
  // Reload the page
  setTimeout(() => {
    window.location.reload();
  }, 500);
}

// ===== UPDATE TIME =====
function updateLastUpdateTime() {
  const now = new Date();
  const timeString = now.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit',
    second: '2-digit'
  });
  
  const lastUpdateEl = document.getElementById('lastUpdate');
  if (lastUpdateEl) {
    lastUpdateEl.textContent = timeString;
  }
}

// ===== UTILITY FUNCTIONS =====
function getCookie(name) {
  let cookieValue = null;
  if (document.cookie && document.cookie !== '') {
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
      cookie = cookie.trim();
      if (cookie.startsWith(name + '=')) {
        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
        break;
      }
    }
  }
  return cookieValue;
}

// ===== FORM SUBMISSIONS =====
document.addEventListener('submit', (e) => {
  if (e.target.id === 'pointsForm' || e.target.id === 'banForm') {
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = '⏳ Processing...';
  }
});

// ===== KEYBOARD SHORTCUTS =====
document.addEventListener('keydown', (e) => {
  // ESC to close modals
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal.show').forEach(modal => {
      modal.classList.remove('show');
    });
  }
  
  // Ctrl/Cmd + K to focus search
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    const activeSection = document.querySelector('.content-section.active');
    const searchInput = activeSection?.querySelector('.search-input');
    if (searchInput) {
      searchInput.focus();
    }
  }
});

console.log('✓ Admin Dashboard initialized');