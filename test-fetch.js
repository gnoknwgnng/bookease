import { fetchBookings } from './src/services/api.js';

// mock API_URL for testing
fetchBookings().then(console.log).catch(console.error);
