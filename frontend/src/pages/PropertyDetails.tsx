import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import { 
  MapPin, Bed, Bath, Square, Calendar, ShieldCheck, 
  MessageSquare, User, IndianRupee, Info, CheckCircle
} from 'lucide-react';

const PropertyDetails: React.FC = () => {
  const { id } = useParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const response = await api.get(`/properties/${id}`);
        setData(response.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  if (loading) return <div className="p-20 text-center">Loading property details...</div>;
  if (!data) return <div className="p-20 text-center text-red-500">Property not found.</div>;

  const property = data.propertyId;

  return (
    <div className="container py-8">
      {/* Header & Gallery */}
      <div className="mb-8">
        <h1 className="text-4xl capitalize font-extrabold mb-4">{property.title}</h1>
        <div className="flex items-center gap-2 text-text-secondary">
          <MapPin size={20} className="text-secondary" />
          <span className="text-lg">{property.location.area}, {property.location.city}, {property.location.state}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          <div className="aspect-video rounded-2xl overflow-hidden shadow-xl">
             <img 
               src={property.images?.[0] || 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=1200'} 
               className="w-full h-full object-cover"
               alt="Property"
             />
          </div>

          <section className="bg-white p-8 rounded-2xl border shadow-sm">
            <h2 className="text-2xl font-bold mb-6">Description</h2>
            <p className="text-text-secondary leading-relaxed whitespace-pre-line">
              {property.description || "No description available for this property."}
            </p>
          </section>

          <section className="bg-white p-8 rounded-2xl border shadow-sm">
            <h2 className="text-2xl font-bold mb-6">Property Overview</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="flex flex-col items-center p-4 bg-gray-50 rounded-xl">
                <Bed className="text-primary mb-2" size={24} />
                <span className="text-xs text-text-secondary uppercase">BHK</span>
                <span className="font-bold">{property.bhkConfig}</span>
              </div>
              <div className="flex flex-col items-center p-4 bg-gray-50 rounded-xl">
                <Square className="text-primary mb-2" size={24} />
                <span className="text-xs text-text-secondary uppercase">Area</span>
                <span className="font-bold">{property.areaSqft} sqft</span>
              </div>
              <div className="flex flex-col items-center p-4 bg-gray-50 rounded-xl">
                <Info className="text-primary mb-2" size={24} />
                <span className="text-xs text-text-secondary uppercase">Type</span>
                <span className="font-bold">{property.propertyType}</span>
              </div>
              <div className="flex flex-col items-center p-4 bg-gray-50 rounded-xl">
                <Calendar className="text-primary mb-2" size={24} />
                <span className="text-xs text-text-secondary uppercase">Available</span>
                <span className="font-bold">{new Date(data.availableFrom).toLocaleDateString()}</span>
              </div>
            </div>
          </section>

          <section className="bg-white p-8 rounded-2xl border shadow-sm">
            <h2 className="text-2xl font-bold mb-6">Amenities</h2>
            <div className="flex flex-wrap gap-3">
              {property.amenities?.map((item: string) => (
                <span key={item} className="flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-full font-medium">
                  <CheckCircle size={16} />
                  {item}
                </span>
              )) || "Standard residential amenities included."}
            </div>
          </section>
        </div>

        {/* Action Sidebar */}
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-2xl border shadow-lg sticky top-24">
            <div className="flex items-baseline gap-2 mb-6">
              <span className="text-3xl font-extrabold text-primary">₹{data.monthlyRent.toLocaleString('en-IN')}</span>
              <span className="text-text-secondary font-medium">/ month</span>
            </div>

            <div className="space-y-4 mb-8">
              <div className="flex justify-between py-3 border-b text-sm">
                <span className="text-text-secondary">Security Deposit</span>
                <span className="font-bold">₹{data.securityDeposit.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-3 border-b text-sm">
                <span className="text-text-secondary">Maintenance</span>
                <span className="font-bold">₹{data.maintenanceCharges} / {data.maintenanceType}</span>
              </div>
              <div className="flex justify-between py-3 border-b text-sm">
                <span className="text-text-secondary">Furnishing</span>
                <span className="font-bold">{property.furnishing}</span>
              </div>
            </div>

            <button className="w-full btn-primary py-4 rounded-xl flex items-center justify-center gap-2 text-lg shadow-green-900/10 mb-4">
              <MessageSquare size={20} />
              Contact Landlord
            </button>
            
            <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl text-blue-800 text-sm">
              <ShieldCheck size={20} />
              <span>Identity of owner verified by RentWise AI Trust Engine.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetails;
