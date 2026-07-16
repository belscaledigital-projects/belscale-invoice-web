const fs = require('fs');

const cssStyles = `
/* ==========================================
   API INTEGRATION BADGES
   ========================================== */
.badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.badge-success {
  background: rgba(76, 175, 80, 0.15);
  color: #4CAF50;
  border: 1px solid rgba(76, 175, 80, 0.3);
}
.badge-danger {
  background: rgba(244, 67, 54, 0.15);
  color: #f44336;
  border: 1px solid rgba(244, 67, 54, 0.3);
}
.btn-danger-outline {
  background: transparent;
  color: #f44336;
  border: 1px solid rgba(244, 67, 54, 0.5);
  transition: all 0.2s ease;
}
.btn-danger-outline:hover {
  background: rgba(244, 67, 54, 0.1);
  border-color: #f44336;
}
`;

fs.appendFileSync('style.css', cssStyles);
console.log('Appended styles successfully!');
