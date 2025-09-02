import { FaQuoteLeft, FaStar } from 'react-icons/fa';

const testimonials = [
  {
    id: 1,
    name: "Sarah Johnson",
    role: "Tea Enthusiast",
    location: "New York, USA",
    description: "The Ceylon Black Tea I ordered exceeded all my expectations. The rich, full-bodied flavor and authentic taste transported me straight to the highlands of Sri Lanka. Exceptional quality and fast delivery!",
    rating: 5,
    avatar: null
  },
  {
    id: 2,
    name: "Michael Chen",
    role: "Restaurant Owner",
    location: "Toronto, Canada",
    description: "As a restaurant owner, I demand the highest quality ingredients. Ceylon Suppliers consistently delivers premium tea that my customers absolutely love. Their attention to detail and customer service is outstanding.",
    rating: 5,
    avatar: null
  },
  {
    id: 3,
    name: "Priya Patel",
    role: "Health & Wellness Coach",
    location: "London, UK",
    description: "I've been recommending Ceylon Suppliers to all my clients. Their organic tea varieties are pure, authentic, and provide the perfect wellness experience. The packaging is beautiful and eco-friendly too!",
    rating: 5,
    avatar: null
  }
];

function Testimonials() {
  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <FaStar key={index} style={{ 
        color: '#FFD700', 
        fontSize: '1rem',
        opacity: index < rating ? 1 : 0.3 
      }} />
    ));
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase();
  };

  return (
    <div style={{
      padding: '4rem 0',
      backgroundColor: '#FAF9F6',
      position: 'relative',
      overflow: 'hidden'
    }}>
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            backgroundColor: 'rgba(0, 91, 150, 0.1)',
            color: '#005B96',
            padding: '0.5rem 1rem',
            borderRadius: '50px',
            fontSize: '0.9rem',
            fontWeight: '500',
            marginBottom: '1.5rem'
          }}>
            <FaQuoteLeft style={{ color: '#005B96' }} />
            Customer Stories
          </div>
          
          <h2 style={{
            fontFamily: 'serif',
            fontSize: '2.5rem',
            fontWeight: 'bold',
            color: '#7B3F00',
            marginBottom: '1rem',
            lineHeight: '1.2'
          }}>
            What Our <span style={{
              background: 'linear-gradient(135deg, #005B96, #3A6B35)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>Customers</span> Say
          </h2>
          
          <p style={{
            fontSize: '1.2rem',
            color: '#1C3C29',
            lineHeight: '1.6',
            maxWidth: '600px',
            margin: '0 auto'
          }}>
            Real feedback from tea lovers who trust our quality and authentic Ceylon experience
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '2rem',
          marginTop: '3rem'
        }}>
          {testimonials.map((testimonial) => (
            <div key={testimonial.id} style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              padding: '2rem',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
              border: '1px solid rgba(123, 63, 0, 0.1)',
              transition: 'all 0.3s ease',
              position: 'relative',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              height: '100%'
            }}>
              <div style={{
                position: 'absolute',
                top: '1.5rem',
                right: '1.5rem',
                width: '40px',
                height: '40px',
                background: 'linear-gradient(135deg, rgba(0, 91, 150, 0.1), rgba(0, 91, 150, 0.2))',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#005B96',
                fontSize: '1.1rem',
                opacity: 0.7
              }}>
                <FaQuoteLeft />
              </div>
              
              <div style={{ 
                marginBottom: '1.5rem',
                flex: '1',
                display: 'flex',
                flexDirection: 'column'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  marginBottom: '1rem'
                }}>
                  {renderStars(testimonial.rating)}
                </div>
                
                <p style={{
                  fontSize: '1.1rem',
                  color: '#1C3C29',
                  lineHeight: '1.6',
                  fontStyle: 'italic',
                  marginBottom: '1.5rem',
                  position: 'relative',
                  paddingLeft: '1rem',
                  flex: '1'
                }}>
                  "{testimonial.description}"
                </p>
              </div>
              
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem'
              }}>
                <div style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #005B96, #3A6B35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                  fontSize: '1.25rem',
                  fontWeight: 'bold',
                  flexShrink: 0,
                  boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)'
                }}>
                  {getInitials(testimonial.name)}
                </div>
                
                <div style={{ flex: 1 }}>
                  <h4 style={{
                    fontSize: '1.1rem',
                    fontWeight: '600',
                    color: '#7B3F00',
                    marginBottom: '0.25rem'
                  }}>{testimonial.name}</h4>
                  <p style={{
                    fontSize: '0.9rem',
                    color: '#005B96',
                    fontWeight: '500',
                    marginBottom: '0.25rem'
                  }}>{testimonial.role}</p>
                  <p style={{
                    fontSize: '0.8rem',
                    color: '#1C3C29'
                  }}>{testimonial.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Testimonials;