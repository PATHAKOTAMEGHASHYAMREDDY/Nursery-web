import axiosInstance from '../api/axios';

/** Send the contact form */
export const sendContactMessage = (data) => axiosInstance.post('/contact', data);
