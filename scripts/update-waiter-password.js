const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

async function updateWaiterPassword() {
  const baseUrl = process.env.API_URL || 'http://localhost:3000';
  
  try {
    console.log('Updating waiter password...');
    
    const response = await fetch(`${baseUrl}/api/waiters/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        mode: 'update-password',
        email: 'waiter@poppys.com',
        newPassword: 'waiterPRC@123',
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Failed to update password');
    }

    console.log('✓ Password updated successfully');
    console.log('Email: waiter@poppys.com');
    console.log('New Password: waiterPRC@123');
  } catch (error) {
    console.error('✗ Error:', error.message);
    process.exit(1);
  }
}

updateWaiterPassword();
