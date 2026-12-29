import { Link } from 'react-router-dom';
import PolicyPage from '../components/PolicyPage';

const linkClass = 'text-green-600 hover:text-green-700 font-medium';

const sections = [
  {
    heading: 'Your account',
    body: 'Please give correct details and keep your password private. You need an account to place an order.',
  },
  {
    heading: 'Products and prices',
    body: 'Prices are in Indian rupees. GST and shipping are added at checkout, and the full total is shown before you pay. Plants are living things, so size, shape and colour can differ a little from the photos.',
  },
  {
    heading: 'Orders and payment',
    body: 'An order is placed only after the payment is successful and you see an order number. Products are sold while stock lasts.',
  },
  {
    heading: 'Coupons',
    body: 'Each coupon can be used once per customer, within its dates and minimum order value.',
  },
  {
    heading: 'Shipping, cancellations and refunds',
    body: (
      <>
        Please read our <Link to="/shipping-policy" className={linkClass}>Shipping Policy</Link> and{' '}
        <Link to="/refund-policy" className={linkClass}>Refund Policy</Link> before you order.
      </>
    ),
  },
  {
    heading: 'Questions',
    body: (
      <>
        If anything is not clear, please <Link to="/contact" className={linkClass}>contact us</Link>.
      </>
    ),
  },
];

const TermsPage = () => (
  <PolicyPage title="Terms & Conditions" intro="The rules for using this store" sections={sections} />
);

export default TermsPage;
