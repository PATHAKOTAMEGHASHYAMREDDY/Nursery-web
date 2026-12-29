import CustomerLayout from '../layouts/CustomerLayout';
import Breadcrumbs from '../../shared/components/Breadcrumbs';

const RefundPolicyPage = () => {
  const breadcrumbs = [
    { label: 'Home', path: '/' },
    { label: 'Refund & Returns Policy' },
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
                Refund and Returns Policy
              </h1>
              <p className="text-gray-600">
                Important information about our cancellation and refund policy
              </p>
            </div>

            {/* Policy Content */}
            <div className="space-y-6">
              {/* Alert Box */}
              <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-r-lg">
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <svg
                      className="h-6 w-6 text-red-500"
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
                    <h2 className="text-xl font-bold text-red-800 mb-2">
                      No Cancellations & Refunds
                    </h2>
                    <p className="text-red-700 text-lg font-semibold">
                      No cancellations & refunds are entertained for Live Plants
                    </p>
                  </div>
                </div>
              </div>

              {/* Detailed Information */}
              <div className="prose max-w-none">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  Why This Policy?
                </h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  Live plants are perishable and living organisms that require special care. 
                  Once an order is placed and prepared for dispatch, we cannot accept cancellations 
                  or process refunds due to the nature of these products.
                </p>

                <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">
                  What Does This Mean?
                </h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  <li>All sales of live plants are final</li>
                  <li>Orders cannot be cancelled once placed</li>
                  <li>Refunds are not available for live plant purchases</li>
                  <li>Returns are not accepted for live plants</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">
                  Quality Assurance
                </h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  We take great care in packaging and shipping your plants. Each plant is:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
                  <li>Carefully inspected before dispatch</li>
                  <li>Properly packed to ensure safe delivery</li>
                  <li>Shipped with care instructions</li>
                  <li>Guaranteed to arrive in healthy condition</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">
                  Damaged or Unhealthy Plants
                </h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  While we cannot offer refunds or returns, if you receive a plant that is:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
                  <li>Significantly damaged during shipping</li>
                  <li>Clearly unhealthy or dying upon arrival</li>
                  <li>Not the plant you ordered</li>
                </ul>
                <p className="text-gray-700 leading-relaxed">
                  Please contact us immediately with photos of the plant and packaging. 
                  We will review your case and work with you to find a suitable solution.
                </p>

                <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">
                  Before You Order
                </h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  Please ensure you:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-700 mb-4">
                  <li>Have selected the correct plant and quantity</li>
                  <li>Provided accurate delivery address</li>
                  <li>Are available to receive the delivery</li>
                  <li>Have read the plant care requirements</li>
                  <li>Understand this no-refund policy</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">
                  Contact Us
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  If you have questions about this policy or concerns about your order, 
                  please contact our customer support team. We're here to help ensure 
                  you have the best experience with your plants.
                </p>
              </div>

              {/* Info Box */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-6 mt-8">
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
                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-semibold text-green-900 mb-2">
                      Need Help?
                    </h3>
                    <p className="text-green-800">
                      Our customer support team is available to answer any questions 
                      about plant selection, care, or delivery. Contact us before placing 
                      your order if you have any concerns.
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

export default RefundPolicyPage;
