import { Link } from 'react-router-dom';
import PolicyPage from '../components/PolicyPage';

const linkClass = 'text-green-600 hover:text-green-700 font-medium';

const sections = [
  {
    heading: 'What we collect',
    body: 'Your name, email address, phone number and delivery addresses, the orders and reviews you make, and the messages you send us.',
  },
  {
    heading: 'How we use it',
    body: 'To create your account, take and deliver your orders, send order and login emails, and answer your questions.',
  },
  {
    heading: 'Payments',
    body: 'Online payments are handled by Razorpay. Your card, UPI and bank details are entered with Razorpay and are not stored by us.',
  },
  {
    heading: 'What is saved in your browser',
    body: 'Your login, cart and wishlist are saved in your browser so they are there when you come back. Logging out removes your login from the browser.',
  },
  {
    heading: 'Who sees it',
    body: 'Delivery partners receive the name, phone number and address needed to deliver your order.',
  },
  {
    heading: 'Your choices',
    body: (
      <>
        You can change your details at any time in your account. For any other request about your data, please{' '}
        <Link to="/contact" className={linkClass}>contact us</Link>.
      </>
    ),
  },
];

const PrivacyPolicyPage = () => (
  <PolicyPage title="Privacy Policy" intro="What we do with your information" sections={sections} />
);

export default PrivacyPolicyPage;
