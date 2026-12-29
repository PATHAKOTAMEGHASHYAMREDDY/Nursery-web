import PropTypes from 'prop-types';
import CustomerLayout from '../layouts/CustomerLayout';
import Breadcrumbs from '../../shared/components/Breadcrumbs';

/** Simple text page used for the legal pages */
const PolicyPage = ({ title, intro, sections }) => (
  <CustomerLayout>
    <div className="bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 py-8">
        <Breadcrumbs items={[{ label: title }]} />
        <div className="bg-white rounded-lg shadow-sm p-8 md:p-12 max-w-4xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 text-center">{title}</h1>
          <p className="text-gray-600 mb-8 text-center">{intro}</p>
          {sections.map(({ heading, body }) => (
            <section key={heading} className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-3">{heading}</h2>
              <div className="text-gray-700 leading-relaxed">{body}</div>
            </section>
          ))}
        </div>
      </div>
    </div>
  </CustomerLayout>
);

PolicyPage.propTypes = {
  title: PropTypes.string.isRequired,
  intro: PropTypes.string.isRequired,
  sections: PropTypes.arrayOf(
    PropTypes.shape({ heading: PropTypes.string.isRequired, body: PropTypes.node.isRequired })
  ).isRequired,
};

export default PolicyPage;
