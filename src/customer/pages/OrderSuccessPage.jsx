import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import CustomerLayout from '../layouts/CustomerLayout';
import Button from '../../shared/components/Button';

const OrderSuccessPage = () => {
  const { orderNumber } = useParams();

  useEffect(() => {
    // Confetti or celebration animation can be added here
    window.scrollTo(0, 0);
  }, []);

  return (
    <CustomerLayout>
      <div className="bg-gray-50 min-h-screen">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-2xl mx-auto">
            {/* Success Icon */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-6">
                <svg
                  className="w-12 h-12 text-green-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>

              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                Order Placed Successfully!
              </h1>
              <p className="text-xl text-gray-600 mb-2">
                Thank you for your purchase
              </p>
              {orderNumber && (
                <p className="text-lg text-gray-700">
                  Order Number:{' '}
                  <span className="font-semibold text-green-600">{orderNumber}</span>
                </p>
              )}
            </div>

            {/* Order Details Card */}
            <div className="bg-white rounded-lg shadow-sm p-8 mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                What's Next?
              </h2>

              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-green-600 font-semibold">1</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      Order Confirmation
                    </h3>
                    <p className="text-gray-600">
                      You will receive an order confirmation email with details of your
                      order.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-green-600 font-semibold">2</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      Order Processing
                    </h3>
                    <p className="text-gray-600">
                      Your order is being prepared for shipment. This usually takes 1-2
                      business days.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-green-600 font-semibold">3</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Delivery</h3>
                    <p className="text-gray-600">
                      Your order will be delivered within 5-7 business days.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              {orderNumber && (
                <Link to={`/account/orders/${orderNumber}`} className="flex-1">
                  <Button variant="primary" className="w-full">
                    <svg
                      className="w-5 h-5 inline-block mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                    View Order Details
                  </Button>
                </Link>
              )}
              <Link to="/products" className="flex-1">
                <Button variant="outline" className="w-full">
                  Continue Shopping
                </Button>
              </Link>
            </div>

            {/* Additional Info */}
            <div className="mt-8 text-center text-sm text-gray-600">
              <p>
                Need help?{' '}
                <Link to="/contact" className="text-green-600 hover:text-green-700">
                  Contact our support team
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

export default OrderSuccessPage;
