import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="leaf-band text-white py-20">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-white">About GreenLeaf Nursery</h1>
            <p className="text-xl text-green-100 max-w-2xl mx-auto">
              Your trusted partner in bringing nature closer to home
            </p>
          </div>
        </section>

        {/* Our Story */}
        <section className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Story</h2>
            <div className="prose prose-lg">
              <p className="text-gray-700 mb-4">
                Welcome to GreenLeaf Nursery, where our passion for plants meets our commitment to quality and customer satisfaction. Founded with a vision to make plant shopping accessible and enjoyable for everyone, we've grown from a small local nursery to a trusted online plant destination.
              </p>
              <p className="text-gray-700 mb-4">
                We believe that every space deserves the beauty and benefits that plants bring. Whether you're a seasoned plant parent or just beginning your green journey, we're here to provide you with healthy, vibrant plants and expert guidance every step of the way.
              </p>
              <p className="text-gray-700">
                Our team of horticulture experts carefully selects and nurtures each plant, ensuring that only the finest specimens reach your doorstep. We're not just selling plants; we're fostering a community of plant enthusiasts who share our love for greenery.
              </p>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="bg-gray-50 py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">Our Values</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-white rounded-2xl p-8 shadow-md hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <div className="text-4xl mb-4">🌱</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Quality First</h3>
                <p className="text-gray-700">
                  Every plant is carefully inspected and nurtured by our expert team to ensure the highest quality standards.
                </p>
              </div>

              <div className="bg-white rounded-2xl p-8 shadow-md hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <div className="text-4xl mb-4">💚</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Customer Care</h3>
                <p className="text-gray-700">
                  Your satisfaction is our priority. We provide ongoing support and guidance to help your plants thrive.
                </p>
              </div>

              <div className="bg-white rounded-2xl p-8 shadow-md hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <div className="text-4xl mb-4">🌍</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Sustainability</h3>
                <p className="text-gray-700">
                  We're committed to eco-friendly practices, from organic growing methods to sustainable packaging.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">Why Choose GreenLeaf?</h2>
            
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl">✓</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Wide Selection</h3>
                  <p className="text-gray-700">From indoor plants to outdoor varieties, we offer an extensive collection for every need and space.</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl">✓</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Expert Guidance</h3>
                  <p className="text-gray-700">Our team of horticulture experts is always ready to help you choose the right plants and provide care tips.</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl">✓</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Safe Delivery</h3>
                  <p className="text-gray-700">We use specialized packaging to ensure your plants arrive healthy and undamaged at your doorstep.</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl">✓</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Healthy Guarantee</h3>
                  <p className="text-gray-700">All our plants come with a health guarantee. If you're not satisfied, we'll make it right.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="leaf-band py-16 text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4 text-white">Ready to Start Your Green Journey?</h2>
            <p className="text-xl text-green-100 mb-8 max-w-2xl mx-auto">
              Explore our collection and find the perfect plants for your space
            </p>
            <Link
              to="/shop"
              className="inline-block bg-white text-green-600 px-8 py-3 rounded-lg font-semibold hover:bg-green-50 transition-colors"
            >
              Shop Now
            </Link>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
}
