// script.js - Complete Ticket Booking System
let mode = 'login';
let currentUser = null;
const users = JSON.parse(localStorage.getItem('users')) || {};

document.addEventListener('DOMContentLoaded', function() {
  document.getElementById('authForm').addEventListener('submit', handleAuth);
  document.getElementById('bookingDate').min = new Date().toISOString().split('T')[0];
});

function handleAuth(e) {
  e.preventDefault();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const authMessage = document.getElementById('authMessage');

  authMessage.textContent = '';
  authMessage.className = 'text-red-500 text-sm';

  if (mode === 'login') {
    if (users[email] && users[email].password === password) {
      currentUser = email;
      showBookingSection();
    } else {
      showAuthMessage('Invalid email or password', 'error');
    }
  } else {
    if (users[email]) {
      showAuthMessage('User already exists', 'error');
    } else if (password.length < 6) {
      showAuthMessage('Password must be at least 6 characters', 'error');
    } else {
      users[email] = { password, bookings: [] };
      localStorage.setItem('users', JSON.stringify(users));
      currentUser = email;
      showAuthMessage('Account created successfully!', 'success');
      setTimeout(showBookingSection, 1000);
    }
  }
}

function showAuthMessage(msg, type) {
  const authMessage = document.getElementById('authMessage');
  authMessage.textContent = msg;
  authMessage.className = `text-sm ${type === 'error' ? 'text-red-500' : 'text-green-500'}`;
}

function toggleAuthMode() {
  mode = mode === 'login' ? 'signup' : 'login';
  document.getElementById('authBtnText').textContent = mode === 'login' ? 'Login' : 'Signup';
  document.getElementById('switchText').textContent = mode === 'login' ? 'Switch to Signup' : 'Switch to Login';
  document.getElementById('authMessage').textContent = '';
}

function showBookingSection() {
  document.getElementById('authSection').classList.add('hidden');
  const bookingSection = document.getElementById('bookingSection');
  bookingSection.classList.remove('hidden');
  document.getElementById('userEmail').textContent = currentUser;
  updateHistoryUI();
  
  // Animate the booking section entrance
  bookingSection.style.opacity = '0';
  bookingSection.style.transform = 'translateY(20px)';
  setTimeout(() => {
    bookingSection.style.opacity = '1';
    bookingSection.style.transform = 'translateY(0)';
  }, 10);
}

function logout() {
  currentUser = null;
  document.getElementById('authForm').reset();
  document.getElementById('authSection').classList.remove('hidden');
  document.getElementById('bookingSection').classList.add('hidden');
}

function changeOptions() {
  const category = document.getElementById('category').value;
  const nameList = document.getElementById('nameList');
  const seatType = document.getElementById('seatType');
  const route = document.getElementById('routeSection');

  nameList.innerHTML = '<option value="" disabled selected>Select Option</option>';
  seatType.innerHTML = '<option value="" disabled selected>Select Type</option>';

  if (category === 'movie') {
    route.classList.add('hidden');
    ['Interstellar', 'Inception', 'KGF', 'Jawan', 'Leo'].forEach(name => {
      nameList.innerHTML += `<option value="${name}">${name}</option>`;
    });
    ['Standard', 'Premium', 'VIP'].forEach(seat => {
      seatType.innerHTML += `<option value="${seat}">${seat}</option>`;
    });
    // Set default cinema location for movies
    document.getElementById('from').value = 'Cinema';
    document.getElementById('to').value = 'Cinema';
  } else {
    route.classList.remove('hidden');
    document.getElementById('from').value = '';
    document.getElementById('to').value = '';
    
    const items = category === 'bus'
      ? ['TSRTC Express', 'Volvo Deluxe', 'Orange Travels', 'APSRTC Non-AC']
      : category === 'train'
      ? ['Vande Bharat', 'Rajdhani', 'Satavahana', 'Godavari Express']
      : ['Emirates', 'Air India', 'IndiGo', 'SpiceJet', 'Vistara'];

    const seatOptions = category === 'bus'
      ? ['General', 'Sleeper', 'AC']
      : category === 'train'
      ? ['General', 'AC Chair Car', 'Sleeper']
      : ['Economy', 'Premium Economy', 'Business', 'First Class'];

    items.forEach(name => {
      nameList.innerHTML += `<option value="${name}">${name}</option>`;
    });

    seatOptions.forEach(seat => {
      seatType.innerHTML += `<option value="${seat}">${seat}</option>`;
    });
  }
}

function submitForm(e) {
  e.preventDefault();
  const category = document.getElementById('category').value;
  const nameList = document.getElementById('nameList').value;
  const seatType = document.getElementById('seatType').value;
  const bookingDate = document.getElementById('bookingDate').value;
  const passengers = document.getElementById('passengers').value;
  
  // Only get from/to if not movie
  let from = '', to = '';
  if (category !== 'movie') {
    from = document.getElementById('from').value;
    to = document.getElementById('to').value;
    if (!from || !to) {
      showAuthMessage('Please enter both departure and destination', 'error');
      return;
    }
  }

  const booking = {
    id: Date.now(),
    category,
    nameList,
    seatType,
    bookingDate,
    passengers,
    route: category === 'movie' ? 'Cinema' : `${from} → ${to}`
  };

  users[currentUser].bookings.push(booking);
  localStorage.setItem('users', JSON.stringify(users));

  showConfirmation(booking);
  showAnimation(category);
  updateHistoryUI();
  document.getElementById('bookingForm').reset();
  document.getElementById('routeSection').classList.add('hidden');
}

function showConfirmation(booking) {
  const confirmation = document.getElementById('confirmation');
  const confirmDetails = document.getElementById('confirmDetails');
  
  confirmDetails.innerHTML = `
    <div class="grid grid-cols-2 gap-2">
      <div><strong>Category:</strong> ${booking.category}</div>
      <div><strong>Service:</strong> ${booking.nameList}</div>
      <div><strong>Class:</strong> ${booking.seatType}</div>
      <div><strong>Passengers:</strong> ${booking.passengers}</div>
      <div><strong>Date:</strong> ${booking.bookingDate}</div>
      <div><strong>${booking.category === 'movie' ? 'Location' : 'Route'}:</strong> ${booking.route}</div>
    </div>
  `;
  
  confirmation.classList.remove('hidden');
  confirmation.style.opacity = '0';
  confirmation.style.transform = 'translateY(10px)';
  setTimeout(() => {
    confirmation.style.opacity = '1';
    confirmation.style.transform = 'translateY(0)';
  }, 10);
}

function updateHistoryUI() {
  const history = document.getElementById('history');
  const historyList = document.getElementById('historyList');
  const noHistory = document.getElementById('noHistory');
  const bookings = users[currentUser]?.bookings || [];

  historyList.innerHTML = '';
  if (bookings.length > 0) {
    bookings.slice().reverse().forEach(booking => {
      const icon = getCategoryIcon(booking.category);
      historyList.innerHTML += `
        <li class="history-item ${booking.category}">
          <div class="flex items-center">
            <div class="category-icon">
              <i class="${icon}"></i>
            </div>
            <div>
              <div class="font-medium">${booking.nameList}</div>
              <div class="text-xs text-gray-500">${booking.bookingDate} • ${booking.seatType}</div>
            </div>
          </div>
          <button onclick="deleteBooking('${booking.id}')" class="delete-btn">
            <i class="fas fa-times"></i>
          </button>
        </li>
      `;
    });
    history.classList.remove('hidden');
    noHistory.classList.add('hidden');
  } else {
    history.classList.add('hidden');
    noHistory.classList.remove('hidden');
  }
}

function getCategoryIcon(category) {
  switch(category) {
    case 'bus': return 'fas fa-bus';
    case 'train': return 'fas fa-train';
    case 'movie': return 'fas fa-film';
    case 'flight': return 'fas fa-plane';
    default: return 'fas fa-ticket-alt';
  }
}

function deleteBooking(id) {
  users[currentUser].bookings = users[currentUser].bookings.filter(b => b.id !== parseInt(id));
  localStorage.setItem('users', JSON.stringify(users));
  updateHistoryUI();
}

function clearHistory() {
  if (confirm('Are you sure you want to clear all booking history?')) {
    users[currentUser].bookings = [];
    localStorage.setItem('users', JSON.stringify(users));
    updateHistoryUI();
  }
}


function printTicket() {
  const bookings = users[currentUser]?.bookings || [];
  if (bookings.length === 0) {
    alert('No booking found to print');
    return;
  }

  const latestBooking = bookings[bookings.length - 1];
  const printWindow = window.open('', '_blank');
  
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Ticket - ${latestBooking.nameList}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
        .ticket { 
          max-width: 500px; 
          margin: 0 auto; 
          border: 2px solid #000; 
          border-radius: 10px; 
          padding: 20px;
          position: relative;
          background: linear-gradient(to bottom right, #f8f8f8, #ffffff);
        }
        .ticket-header { 
          text-align: center; 
          margin-bottom: 20px;
          padding-bottom: 10px;
          border-bottom: 1px dashed #ccc;
        }
        .ticket-body { margin-bottom: 20px; }
        .ticket-row { 
          display: flex; 
          justify-content: space-between; 
          margin-bottom: 8px;
        }
        .ticket-label { font-weight: bold; color: #555; }
        .ticket-value { text-align: right; }
        .ticket-footer { 
          text-align: center; 
          font-size: 12px; 
          color: #777;
          margin-top: 20px;
          padding-top: 10px;
          border-top: 1px dashed #ccc;
        }
        .ticket-qr { 
          position: absolute; 
          top: 20px; 
          right: 20px;
          width: 80px;
          height: 80px;
          background: #eee;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          color: #999;
        }
        .ticket-id {
          position: absolute;
          bottom: 15px;
          right: 20px;
          font-size: 10px;
          color: #999;
        }
        @media print {
          body { padding: 0; }
          .ticket { border: none; box-shadow: none; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="ticket">
        <div class="ticket-qr">
          QR CODE<br>SCAN HERE
        </div>
        <div class="ticket-header">
          <h1>${latestBooking.category.toUpperCase()} TICKET</h1>
          <h2>${latestBooking.nameList}</h2>
        </div>
        <div class="ticket-body">
          <div class="ticket-row">
            <span class="ticket-label">Booking ID:</span>
            <span class="ticket-value">${latestBooking.id}</span>
          </div>
          <div class="ticket-row">
            <span class="ticket-label">Date:</span>
            <span class="ticket-value">${latestBooking.bookingDate}</span>
          </div>
          ${latestBooking.category === 'movie' ? `
            <div class="ticket-row">
              <span class="ticket-label">Location:</span>
              <span class="ticket-value">${latestBooking.route}</span>
            </div>
          ` : `
            <div class="ticket-row">
              <span class="ticket-label">Route:</span>
              <span class="ticket-value">${latestBooking.route}</span>
            </div>
          `}
          <div class="ticket-row">
            <span class="ticket-label">Seat Type:</span>
            <span class="ticket-value">${latestBooking.seatType}</span>
          </div>
          <div class="ticket-row">
            <span class="ticket-label">Passengers:</span>
            <span class="ticket-value">${latestBooking.passengers}</span>
          </div>
        </div>
        <div class="ticket-footer">
          <p>Thank you for booking with us!</p>
          <p>Please present this ticket at the entrance</p>
        </div>
        <div class="ticket-id">ID: ${latestBooking.id}</div>
      </div>
      <div class="no-print" style="text-align:center;margin-top:20px;">
        <button onclick="window.print()" style="padding:10px 20px;background:#4CAF50;color:white;border:none;border-radius:5px;cursor:pointer;">
          Print Ticket
        </button>
        <button onclick="window.close()" style="padding:10px 20px;background:#f44336;color:white;border:none;border-radius:5px;cursor:pointer;margin-left:10px;">
          Close
        </button>
      </div>
      <script>
        setTimeout(function() {
          window.print();
        }, 500);
      </script>
    </body>
    </html>
  `);
  printWindow.document.close();
}

function showAnimation(type) {
  const animationBox = document.getElementById("animation");
  const icon = document.createElement("div");
  
  switch(type) {
    case "bus":
      icon.innerHTML = "🚌";
      icon.classList.add("bus");
      break;
    case "train":
      icon.innerHTML = "🚆";
      icon.classList.add("train");
      break;
    case "movie":
      icon.innerHTML = "🎬";
      icon.classList.add("movie");
      break;
    case "flight":
      icon.innerHTML = "✈️";
      icon.classList.add("flight");
      break;
  }

  animationBox.innerHTML = "";
  animationBox.appendChild(icon);

  setTimeout(() => {
    if (animationBox.contains(icon)) {
      animationBox.removeChild(icon);
    }
  }, 5000);
}