import PropTypes from 'prop-types';

const AddressCard = ({ address, selected, onSelect, onEdit, onDelete, onSetDefault, showActions = true }) => {
  return (
    <div
      className={`relative p-4 rounded-lg border-2 transition-all ${onSelect ? 'cursor-pointer' : ''} ${
        selected
          ? 'border-green-600 bg-green-50'
          : 'border-gray-200 hover:border-green-300'
      }`}
      onClick={() => onSelect && onSelect(address)}
    >
      {/* Radio Button */}
      {onSelect && (
        <div className="absolute top-4 right-4">
          <input
            type="radio"
            checked={selected}
            onChange={() => onSelect(address)}
            className="w-5 h-5 text-green-600 focus:ring-green-500"
          />
        </div>
      )}

      {/* Default Badge */}
      {address.is_default && (
        <span className="inline-block px-2 py-1 mb-2 text-xs font-semibold text-green-800 bg-green-100 rounded">
          Default
        </span>
      )}

      {/* Address Details */}
      <div className="pr-8">
        <h4 className="font-semibold text-gray-900 mb-1">{address.full_name}</h4>
        <p className="text-gray-700 mb-1">
          {address.address_line1}
          {address.address_line2 && `, ${address.address_line2}`}
        </p>
        <p className="text-gray-700 mb-1">
          {address.city}, {address.state} - {address.postal_code}
        </p>
        <p className="text-gray-600 text-sm">Phone: {address.phone}</p>
      </div>

      {/* Action Buttons */}
      {showActions && (
        <div className="flex gap-2 mt-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit && onEdit(address);
            }}
            className="text-sm text-green-600 hover:text-green-700 font-medium"
          >
            Edit
          </button>
          <span className="text-gray-300">|</span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete && onDelete(address);
            }}
            className="text-sm text-red-600 hover:text-red-700 font-medium"
          >
            Delete
          </button>
          {onSetDefault && !address.is_default && (
            <>
              <span className="text-gray-300">|</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSetDefault(address);
                }}
                className="text-sm text-gray-600 hover:text-gray-900 font-medium"
              >
                Set as Default
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

AddressCard.propTypes = {
  address: PropTypes.shape({
    id: PropTypes.string.isRequired,
    full_name: PropTypes.string.isRequired,
    phone: PropTypes.string.isRequired,
    address_line1: PropTypes.string.isRequired,
    address_line2: PropTypes.string,
    city: PropTypes.string.isRequired,
    state: PropTypes.string.isRequired,
    postal_code: PropTypes.string.isRequired,
    is_default: PropTypes.bool,
  }).isRequired,
  selected: PropTypes.bool,
  onSelect: PropTypes.func,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
  onSetDefault: PropTypes.func,
  showActions: PropTypes.bool,
};

export default AddressCard;
