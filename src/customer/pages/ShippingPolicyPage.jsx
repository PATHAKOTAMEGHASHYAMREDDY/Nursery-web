import { Link } from 'react-router-dom';
import CustomerLayout from '../layouts/CustomerLayout';
import Breadcrumbs from '../../shared/components/Breadcrumbs';

const ShippingPolicyPage = () => {
  const breadcrumbs = [
    { label: 'Home', path: '/' },
    { label: 'Shipping Policy' },
  ];

  return (
    <CustomerLayout>
      <div className="bg-gray-50 min-h-screen">
        <div className="container mx-auto px-4 py-8">
          <Breadcrumbs items={breadcrumbs} />

          <div className="bg-white rounded-lg shadow-sm p-8 md:p-12 max-w-4xl mx-auto">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Shipping Policy
              </h1>
              <p className="text-gray-600">
                Delivery information and timelines for your orders
              </p>
            </div>

            {/* Policy Content */}
            <div className="space-y-6">
              {/* Delivery Timeline - Highlighted */}
              <div className="bg-green-50 border-l-4 border-green-500 p-6 rounded-r-lg">
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <svg
                      className="h-6 w-6 text-green-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
                      />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <h2 className="text-xl font-bold text-green-900 mb-3">
                      Delivery Timeline
                    </h2>
                    <div className="space-y-2">
                      <p className="text-green-800 text-lg font-semibold">
                        📦 All deliveries within South India: <span className="text-green-600">5-7 working days</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Detailed Information */}
              <div className="prose max-w-none">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  Shipping Coverage
                </h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  We ship live plants only to the South Indian states and union territories 
                  listed below, with special care and packaging to ensure they reach you in 
                  perfect condition.
                </p>

                <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">
                  States and Union Territories We Deliver To
                </h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  We deliver to the following South Indian states and union territories:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
                  <li>Tamil Nadu</li>
                  <li>Kerala</li>
                  <li>Karnataka</li>
                  <li>Andhra Pradesh</li>
                  <li>Telangana</li>
                  <li>Puducherry</li>
                  <li>Lakshadweep</li>
                  <li>Andaman and Nicobar Islands</li>
                </ul>
                <p className="text-gray-700 leading-relaxed">
                  <strong>Delivery Time:</strong> 5-7 working days from order confirmation
                </p>

                <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">
                  Other States
                </h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  We do not deliver to other states and union territories of India yet. If you 
                  select an address outside the list above, checkout will tell you that we 
                  cannot deliver there, and you will not be able to pay for the order.
                </p>

                <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">
                  Shipping Charges
                </h3>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <p className="text-gray-700 leading-relaxed mb-2">
                    <strong>Tamil Nadu:</strong> ₹120 per order
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    <strong>Other South Indian states and union territories listed above:</strong> ₹200 per order
                  </p>
                </div>

                <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">
                  Order Processing
                </h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  Orders are processed within 1-2 business days after payment confirmation. 
                  You will receive tracking information via email and SMS once your order is dispatched.
                </p>

                <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">
                  What is a Working Day?
                </h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  Working days exclude Sundays and national holidays. Deliveries are typically 
                  made between 9 AM to 7 PM on working days.
                </p>

                <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">
                  Packaging and Care
                </h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  All plants are carefully packaged to ensure safe transit:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
                  <li>Special protective packaging for live plants</li>
                  <li>Moisture retention for plant health</li>
                  <li>Secure boxing to prevent damage</li>
                  <li>Care instructions included with every order</li>
                  <li>"Handle with Care" labels on all packages</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">
                  Tracking Your Order
                </h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  You can track your order anytime using:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
                  <li>Tracking link sent via email</li>
                  <li>SMS updates on order status</li>
                  <li>"Track Order" page on our website</li>
                  <li>Your account dashboard under "My Orders"</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">
                  Delivery Instructions
                </h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  To ensure smooth delivery:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
                  <li>Ensure someone is available to receive the delivery</li>
                  <li>Provide accurate address with landmarks</li>
                  <li>Keep your phone accessible for courier contact</li>
                  <li>Inspect the package before accepting delivery</li>
                  <li>Report any damage immediately with photos</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">
                  Delays and Issues
                </h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  While we strive for timely delivery, delays may occur due to:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
                  <li>Weather conditions affecting plant safety</li>
                  <li>Remote or difficult-to-access locations</li>
                  <li>Local holidays or restrictions</li>
                  <li>Courier partner delays</li>
                </ul>
                <p className="text-gray-700 leading-relaxed">
                  We will notify you immediately if any such delays occur and provide updated delivery timelines.
                </p>

                <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">
                  Failed Delivery Attempts
                </h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  If delivery cannot be completed:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
                  <li>Up to 3 delivery attempts will be made</li>
                  <li>You will be contacted via phone/SMS</li>
                  <li>Packages may be returned if undeliverable</li>
                  <li>Return shipping charges may apply</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">
                  Contact Us
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  For any shipping-related queries, please contact our customer support team. 
                  We're here to ensure your plants reach you safely and on time.
                </p>
              </div>

              {/* Info Box */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mt-8">
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <svg
                      className="h-6 w-6 text-yellow-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-semibold text-yellow-900 mb-2">
                      Important Note
                    </h3>
                    <p className="text-yellow-800">
                      Please note that live plants cannot be cancelled or returned once shipped. 
                      Review our <Link to="/refund-policy" className="text-yellow-900 font-semibold underline">Refund Policy</Link> before 
                      placing your order.
                    </p>
                  </div>
                </div>
              </div>

              {/* Last Updated */}
              <div className="text-center pt-8 border-t">
                <p className="text-sm text-gray-500">
                  Last Updated: December 2024
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

export default ShippingPolicyPage;
