import PropTypes from 'prop-types';

const steps = [
  { number: 1, title: 'Address', description: 'Shipping details' },
  { number: 2, title: 'Payment', description: 'Review and pay' },
];

const CheckoutStepper = ({ currentStep }) => {
  return (
    <div className="mb-16">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <div key={step.number} className="flex items-center flex-1">
            {/* Step Circle */}
            <div className="relative flex flex-col items-center">
              <div
                className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all ${
                  currentStep >= step.number
                    ? 'bg-green-600 border-green-600 text-white'
                    : 'bg-white border-gray-300 text-gray-500'
                }`}
              >
                {currentStep > step.number ? (
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                ) : (
                  <span className="font-semibold">{step.number}</span>
                )}
              </div>

              {/* Step Label */}
              <div className={`absolute top-12 whitespace-nowrap ${index === 0 ? 'left-0 text-left' : 'text-center'}`}>
                <div
                  className={`text-sm font-semibold ${
                    currentStep >= step.number ? 'text-green-600' : 'text-gray-500'
                  }`}
                >
                  {step.title}
                </div>
                <div className="text-xs text-gray-500 hidden sm:block">
                  {step.description}
                </div>
              </div>
            </div>

            {/* Connecting Line */}
            {index < steps.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-2 transition-all ${
                  currentStep > step.number ? 'bg-green-600' : 'bg-gray-300'
                }`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

CheckoutStepper.propTypes = {
  currentStep: PropTypes.number.isRequired,
};

export default CheckoutStepper;
