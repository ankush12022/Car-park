import React, { useEffect, useState } from "react";
import Home1 from "../assets/Home1.jpg";
import { CiMap } from "react-icons/ci";
import { BsSuitcaseLg } from "react-icons/bs";
import { FaCarSide } from "react-icons/fa";
import { FaPlaneUp } from "react-icons/fa6";
import { GiAirBalloon } from "react-icons/gi";
import { MdArrowOutward } from "react-icons/md";
import axios from 'axios'
import "./Hero.css";
import info1 from "../assets/info1.jpg";
import info2 from "../assets/info2.jpg";
import info3 from "../assets/info3.jpg";
import info4 from "../assets/info4.jpg";
import up from "../assets/up.jpg";
import punjab from "../assets/punjab.jpg";
import haryana from "../assets/haryana.jpg";
import himachal from "../assets/himachal.jpg";
import rajasthan from "../assets/rajasthan.jpg";
import mumbai from "../assets/mumbai.jpg";
import assam from "../assets/assam.jpg";
import kerela from "../assets/kerela.jpg";
import founder2 from "../assets/founder2.jpeg";
import founder1 from "../assets/founder1.jpeg";
import founder3 from "../assets/founder3.jpeg"
import founder4 from "../assets/founder4.jpeg"
const loadScript = (src) => {
  return new Promise((resolve) => {
    const script = document.createElement('script')
    script.src = src
    script.onload = () => {
      resolve(true)
    }
    script.onerror = () => {
      resolve(false)
    }
    document.body.appendChild(script)
  })
}

function Home() {
  const [name, setName] = useState("")
  const [phoneNo, setPhoneNo] = useState("")
  const [pincode, setPincode] = useState("")
  const [showJoinForm, setShowJoinForm] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [area, setArea] = useState("")
  const [vehicleType, setVehicleType] = useState("")
  const [availableSlots, setAvailableSlots] = useState([])
  const [selectedSlot, setSelectedSlot] = useState("")
  const [address, setAddress] = useState("")
  const [vehicleNumber, setVehicleNumber] = useState("")
  const [idProofNumber, setIdProofNumber] = useState("")
  const [duration, setDuration] = useState(1)
  const [price, setPrice] = useState(0)
  
  const [isPaid, setIsPaid] = useState(false)

  useEffect(() => {
    if (vehicleType && duration) {
      setPrice(calculatePrice(vehicleType, duration))
    }
  }, [vehicleType, duration])

  const handleFormSubmit = (e) => {
    e.preventDefault()
    if (name && phoneNo && pincode) {
      setShowModal(true)
    } else {
      alert("Please fill in all the required fields")
    }
  }
  const handlePhoneNoChange = (e) => {
    const value = e.target.value
    if (value.length <= 10 && /^\d*$/.test(value)) {
      setPhoneNo(value)
    }
  }

  const handleJoinNowClick = () => {
    setShowJoinForm(true)
  }
  const handleModalSubmit = async (e) => {
    e.preventDefault();
    if (!isPaid) {
      alert("Please complete the payment before submitting your request.")
      return
    }
    const newRequest = {
      name,
      phoneNo,
      pincode,
      area,
      vehicleType,
      selectedSlot,
      address,
      vehicleNumber,
      idProofNumber,
      duration,
      price,
      status: 'pending'
    }
    try {
      await axios.post('http://localhost:3300/parking-requests', newRequest)
      setShowModal(false)
      setIsPaid(false)
      alert("Your parking request has been submitted successfully!")
    } catch (error) {
      console.error('Error submitting parking request:', error)
      alert("There was an error submitting your request. Please try again.")
    }
  }


  const calculatePrice = (vehicleType, duration) => {
    const baseRates = {
      'Car': 10,
      'Bike': 5,
      'Truck': 20,
      'Van': 15,
      'Bus': 25
    }
    return baseRates[vehicleType] * duration
  }
  const updateAvailableSlots = async (vehicleType) => {
    try {
      const response = await axios.get('http://localhost:3300/parking-requests')
      const existingRequests = response.data
      const totalSlots = {
        'Car': 35,
        'Bike': 25,
        'Truck': 10,
        'Van': 20,
        'Bus': 10
      }
      const occupiedSlots = existingRequests.filter(r => r.vehicleType === vehicleType && r.status === 'accepted').length
      const available = totalSlots[vehicleType] - occupiedSlots
      setAvailableSlots(Array.from({ length: available }, (_, i) => `${vehicleType}-${i + 1}`))
    } catch (error) {
      console.error('Error fetching parking requests:', error)
    }
  }

  const handlePayment = async () => {
    const res = await loadScript('https://checkout.razorpay.com/v1/checkout.js')

    if (!res) {
      alert('Razorpay SDK failed to load. Are you online?')
      return
    }

    
    const result = await axios.post('http://localhost:3300/create-order', {
      amount: price * 100, 
    })

    if (!result) {
      alert('Server error. Are you online?')
      return
    }

    const { amount, id: order_id, currency } = result.data

    const options = {
      key: 'rzp_test_jnFll4vBKCwPho',
      amount: amount.toString(),
      currency: currency,
      name: 'PARK+',
      description: 'Parking Space Booking',
      order_id: order_id,
      handler: async function (response) {
        const data = {
          orderCreationId: order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpayOrderId: response.razorpay_order_id,
          razorpaySignature: response.razorpay_signature,
        }

        const result = await axios.post('http://localhost:3300/payment-verification', data)

        if (result.data.msg === 'success') {
          setIsPaid(true)
          alert("Payment successful! You can now submit your parking request.")
        } else {
          alert("Payment failed. Please try again.")
        }
      },
      prefill: {
        name: name,
        email: 'example@example.com',
        contact: phoneNo,
      },
      theme: {
        color: '#00B7D9',
      },
    }

    const paymentObject = new window.Razorpay(options)
    paymentObject.open()
  }

  return (
    <>
      <main>
        <section className="hero">
          <img src={Home1} alt="Hero Image" className="hero-image" />
          <div className="hero-overlay">
            <h1 className="hero-title">Welcome to PARK+</h1>
            <p className="hero-subtitle">
              Revolutionizing urban mobility with innovative parking management
              solutions. Enjoy seamless parking experiences and enhanced
              convenience wherever you go.
            </p>
            <button className="hero-button">Learn More</button>
            <div className="overlay-container">
              <div className="overlay-container-section1">
                <CiMap style={{ height: "70", width: "70" }} />
                <h3>Search Spaces</h3>
                <p>
                  Discover available parking spaces near you, hassle-free and
                  convenient.
                </p>
              </div>
              <div className="overlay-container-section2">
                <BsSuitcaseLg style={{ height: "70", width: "70" }} />
                <h3>Book Spaces</h3>
                <p>
                  Find your perfect parking spot with ease and reserve in
                  seconds
                </p>
              </div>
              <div className="overlay-container-section3">
                <FaCarSide style={{ height: "70", width: "70" }} />
                <h3>Arrive & Park</h3>
                <p>
                  Arrive with confidence, park with ease—your spot is just a
                  click away.
                </p>
              </div>
            </div>
            {showJoinForm ? (
            <div className="hero-form">
              <h2>Join Park+</h2>
              <form onSubmit={handleFormSubmit}>
                <label>
                  Name
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your Name"
                    required
                  />
                </label>
                <br />
                <label>
                  Phone No:
                  <input
                    type="text"
                    value={phoneNo}
                    onChange={handlePhoneNoChange}
                    maxLength={10}
                    required
                    placeholder="Your Contact Number"
                  />
                </label>
                <br />
                <label>
                  Pincode:
                  <input
                    type="text"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    maxLength={6}
                    required
                    placeholder="Area Pincode"
                  />
                </label>
                <br />
                <button type="submit">Join Now</button>
              </form>
            </div>
          ) : (
            <div className="hero-form">
              <h2>Find Parking Spaces Near You </h2>
              <form onSubmit={handleFormSubmit}>
                <label>
                  Name
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your Name"
                    required
                  />
                </label>
                <br />
                <label>
                  Phone No:
                  <input
                    type="text"
                    value={phoneNo}
                    onChange={handlePhoneNoChange}
                    maxLength={10}
                    required
                    placeholder="Your Contact Number"
                  />
                </label>
                <br />
                <label>
                  Pincode:
                  <input
                    type="text"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    maxLength={6}
                    required
                    placeholder="Area Pincode"
                  />
                </label>
                <br />
                <button type="submit">Find Parking Lots</button>
              </form>
            </div>
          )}
          </div>
        </section>
        {showModal && (
          <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <h2 className="text-2xl font-bold mb-4 text-gray-900">Complete Your Booking</h2>
                <form onSubmit={handleModalSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <p className="text-gray-700"><strong>Name:</strong> {name}</p>
                    <p className="text-gray-700"><strong>Phone:</strong> {phoneNo}</p>
                    <p className="text-gray-700"><strong>Pincode:</strong> {pincode}</p>
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 font-medium mb-1">
                      Select Area
                    </label>
                    <select
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      required
                      className="w-full px-4 py-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#00B7D9]"
                    >
                      <option value="">Select an area</option>
                      <option value="Area1">Area 1</option>
                      <option value="Area2">Area 2</option>
                      <option value="Area3">Area 3</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-700 font-medium mb-1">
                      Vehicle Type
                    </label>
                    <select
                      value={vehicleType}
                      onChange={(e) => {
                        setVehicleType(e.target.value)
                        updateAvailableSlots(e.target.value)
                      }}
                      required
                      className="w-full px-4 py-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#00B7D9]"
                    >
                      <option value="">Select vehicle type</option>
                      <option value="Car">Car</option>
                      <option value="Bike">Bike</option>
                      <option value="Truck">Truck</option>
                      <option value="Van">Van</option>
                      <option value="Bus">Bus</option>
                    </select>
                  </div>

                  {vehicleType && (
                    <div>
                      <label className="block text-gray-700 font-medium mb-1">
                        Available Slots
                      </label>
                      <select
                        value={selectedSlot}
                        onChange={(e) => setSelectedSlot(e.target.value)}
                        required
                        className="w-full px-4 py-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#00B7D9]"
                      >
                        <option value="">Select a slot</option>
                        {availableSlots.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-gray-700 font-medium mb-1">
                      Address
                    </label>
                    <input
                      type="text"
                      value={address}
                
onChange={(e) => setAddress(e.target.value)}
                      required
                      className="w-full px-4 py-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#00B7D9]"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 font-medium mb-1">
                      Vehicle Number
                    </label>
                    <input
                      type="text"
                      value={vehicleNumber}
                      onChange={(e) => setVehicleNumber(e.target.value)}
                      required
                      className="w-full px-4 py-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#00B7D9]"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 font-medium mb-1">
                      ID Proof Number
                    </label>
                    <input
                      type="text"
                      value={idProofNumber}
                      onChange={(e) => setIdProofNumber(e.target.value)}
                      required
                      className="w-full px-4 py-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#00B7D9]"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 font-medium mb-1">
                      Duration (hours)
                    </label>
                    <input
                      type="number"
                      value={duration}
                      onChange={(e) => setDuration(parseInt(e.target.value))}
                      min="1"
                      required
                      className="w-full px-4 py-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#00B7D9]"
                    />
                  </div>

                  <div>
                    <p className="text-gray-700 font-medium">
                      Price: ${price}
                    </p>
                  </div>

                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={handlePayment}
                      className="flex-1 bg-[#00B7D9] text-white py-2 px-4 rounded hover:bg-[#0095b0] transition-colors duration-200"
                    >
                      Pay Now
                    </button>
                    <button
                      type="submit"
                      className={`flex-1 py-2 px-4 rounded transition-colors duration-200 ${
                        isPaid
                          ? "bg-green-500 text-white hover:bg-green-600"
                          : "bg-gray-300 text-gray-500 cursor-not-allowed"
                      }`}
                      disabled={!isPaid}
                    >
                      Submit Request
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded hover:bg-gray-300 transition-colors duration-200"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
        <section className="features">
          <div className="features-title">
            <h3>
              Elevate Your Parking Facility with Our
              <h3 style={{ color: "#387cca" }}></h3>Automated Parking Management
              System
            </h3>
            <p className="features-subtitle">
              Transform your parking facility into a state-of-the-art operation
              with our cutting-edge automated parking management system.
              Designed to streamline operations and enhance user experience, our
              system offers a host of benefits that set your facility apart.
            </p>
            <button className="cta-button" onClick={handleJoinNowClick}>
              Join Now
            </button>
          </div>

          <div className="features-container">
            <p className="features-title1">Available Parking Spaces</p>
            <h5 className="features-title2">Manage your Parking Space</h5>
            <div className="features-container-sections">
              <div className="features-container-section1">
                <div
                  style={{
                    display: "flex",
                    fontSize: "10px",
                    marginBottom: "10px",
                  }}
                >
                  <FaPlaneUp
                    style={{ height: "50", width: "50", color: "#387cca" }}
                  ></FaPlaneUp>
                  <div style={{ marginLeft: "10px", marginTop: "6px" }}>
                    <p style={{ fontWeight: "bold", fontSize: "15px" }}>
                      Airport Parking
                    </p>
                    <p style={{ color: "#387cca" }}>Safe & secure</p>
                  </div>
                </div>
                <p style={{ borderTop: "1px solid grey" }}>
                  Experience safe and secure airport parking with our advanced
                  parking management system.
                </p>
              </div>
              <div className="features-container-section2">
                <div
                  style={{
                    display: "flex",
                    fontSize: "10px",
                    marginBottom: "10px",
                  }}
                >
                  <FaCarSide
                    style={{ height: "50", width: "50", color: "#387cca" }}
                  />
                  <div style={{ marginLeft: "10px", marginTop: "6px" }}>
                    <p style={{ fontWeight: "bold", fontSize: "15px" }}>
                      Overnight Parking
                    </p>
                    <p style={{ color: "#387cca" }}>With more Freedom</p>
                  </div>
                </div>
                <p style={{ borderTop: "1px solid grey" }}>
                  Enjoy more freedom with hassle-free overnight parking options
                  tailored for your convenience.
                </p>
              </div>
              <div className="features-container-section3">
                <div
                  style={{
                    display: "flex",
                    fontSize: "10px",
                  }}
                >
                  <GiAirBalloon
                    style={{ height: "50", width: "50", color: "#387cca" }}
                  />
                  <div style={{ marginLeft: "10px", marginTop: "6px" }}>
                    <p style={{ fontWeight: "bold", fontSize: "15px" }}>
                      Events Parking
                    </p>
                    <p style={{ color: "#387cca" }}>Close to the Venue</p>
                  </div>
                </div>
                <p style={{ borderTop: "1px solid grey" }}>
                  Park conveniently close to the venue with our dedicated events
                  parking service.
                </p>
              </div>
            </div>
          </div>
        </section>
        <section className="info">
          <div className="info-heading">
            <p>WHY CHOOSE US</p>
          </div>
          <div className="info-subheading">
            <h2>
              Take advantage of our special deals while getting{" "}
              <h2 style={{ color: "#387cca" }}>fast & quality service.</h2>
            </h2>
          </div>
          <div className="info-container">
            <div className="info-container1">
              <img src={info1} alt="info1" style={{ borderRadius: "10px" }} />
              <h2
                className="text-xl font-bold mb-2"
                style={{
                  color: "#387cca",
                  marginTop: "10px",
                  fontSize: "15px",
                  padding: "10px 10px",
                  textAlign: "center",
                }}
              >
                Increased Automated Efficiency
              </h2>
              <p
                className="text-gray-600"
                style={{
                  fontSize: "14px",
                  padding: "5px 5px",
                  textAlign: "center",
                  marginBottom: "20px",
                }}
              >
                Automates manual tasks, leading to faster operations and reduced
                labor costs.
              </p>
            </div>
            <div className="info-container2">
              <img src={info2} alt="" style={{ borderRadius: "10px" }} />
              <h2
                className="text-xl font-bold mb-2"
                style={{
                  color: "#387cca",
                  marginTop: "10px",
                  fontSize: "15px",
                  padding: "10px 10px",
                  textAlign: "center",
                }}
              >
                Enhanced User Experience
              </h2>
              <p
                className="text-gray-600"
                style={{
                  fontSize: "14px",
                  padding: "5px 5px",
                  textAlign: "center",
                }}
              >
                Provides convenience through features like online booking,
                mobile payments.
              </p>
            </div>
            <div className="info-container3">
              <img src={info3} alt="" style={{ borderRadius: "10px" }} />
              <h2
                className="text-xl font-bold mb-2"
                style={{
                  color: "#387cca",
                  marginTop: "10px",
                  fontSize: "15px",
                  padding: "10px 10px",
                  textAlign: "center",
                }}
              >
                Increased Revenue
              </h2>
              <p
                className="text-gray-600"
                style={{
                  fontSize: "14px",
                  padding: "5px 5px",
                  textAlign: "center",
                }}
              >
                Generates additional income through premium parking spots.
              </p>
            </div>
            <div className="info-container4">
              <img
                src={info4}
                alt=""
                style={{ borderRadius: "10px", height: "57%" }}
              />
              <h2
                className="text-xl font-bold mb-2"
                style={{
                  color: "#387cca",
                  marginTop: "10px",
                  fontSize: "15px",
                  padding: "10px 10px",
                  textAlign: "center",
                }}
              >
                Reduced Environmental Impact
              </h2>
              <p
                className="text-gray-600"
                style={{
                  fontSize: "14px",
                  padding: "5px 5px",
                  textAlign: "center",
                }}
              >
                Contributes to sustainable practices by reducing traffic
                congestion and emissions
              </p>
            </div>
          </div>
        </section>
        <section>
          <div className="container-serve">
            <h1
              style={{
                fontSize: "16px",
                marginBottom: "20px",
                marginBottom: "15px",
              }}
            >
              OUR PRESENCE
            </h1>
            <h2 style={{ fontSize: "24px", fontWeight: "bold" }}>
              Areas We Are Serving
            </h2>
            <div className="serve-buttons">
              <button className="serve-button1">All places</button>
              <button className="serve-button2">North India</button>
              <button className="serve-button3">South India</button>
            </div>
            <div className="serve-cards">
              <div className="serve-card1">
                <img src={up} alt="Uttar Pradesh" />
                <div className="serve-overlay">
                  <h3>Uttar Pradesh</h3>
                  <MdArrowOutward style={{ color: "white" }}></MdArrowOutward>
                </div>
              </div>
              <div className="serve-card2">
                <img src={punjab} alt="Punjab" />
                <div className="serve-overlay">
                  <h3>Punjab</h3>
                  <MdArrowOutward style={{ color: "white" }}></MdArrowOutward>
                </div>
              </div>
              <div className="serve-card3">
                <img src={haryana} alt="Haryana" />
                <div className="serve-overlay">
                  <h3>Haryana</h3>
                  <MdArrowOutward style={{ color: "white" }}></MdArrowOutward>
                </div>
              </div>
              <div className="serve-card4">
                <img src={himachal} alt="Himachal Pradesh" />
                <div className="serve-overlay">
                  <h3>Himachal Pradesh</h3>
                  <MdArrowOutward style={{ color: "white" }}></MdArrowOutward>
                </div>
              </div>
              <div className="serve-card5">
                <img src={rajasthan} alt="Rajasthan" />
                <div className="serve-overlay">
                  <h3>Rajasthan</h3>
                  <MdArrowOutward style={{ color: "white" }}></MdArrowOutward>
                </div>
              </div>
              <div className="serve-card6">
                <img src={mumbai} alt="Mumbai" />
                <div className="serve-overlay">
                  <h3>Mumbai</h3>
                  <MdArrowOutward style={{ color: "white" }}></MdArrowOutward>
                </div>
              </div>
              <div className="serve-card7">
                <img src={assam} alt="Assam" />
                <div className="serve-overlay">
                  <h3>Assam</h3>
                  <MdArrowOutward style={{ color: "white" }}></MdArrowOutward>
                </div>
              </div>
              <div className="serve-card8">
                <img src={kerela} alt="Kerala" />
                <div className="serve-overlay">
                  <h3>Kerela</h3>
                  <MdArrowOutward style={{ color: "white" }}></MdArrowOutward>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section>
          <div className="testimonials-container">
            <div className="testimonials-heading">
              <h1
                style={{
                  fontSize: "20px",
                  marginBottom: "15px",
                  marginBottom: "15px",
                }}
              >
                OUR FOUNDERS
              </h1>
              <h2 style={{ fontSize: "24px", fontWeight: "bold",marginBottom:"20px" }}>
              </h2>
              <p className="testimonial-text">The visionaries behind our journey, dedicated to excellence and driven by a passion to serve you better every day.</p>
            </div>
            <div className="testimonial-card-sec">
              <div className="founder-cards">
                <div className="founder-card1">
                  <img src={founder1} alt="" />
                  <div className="founder-overlay">
                    <h3>SWARIT SHARMA</h3>
                    <p>Frontend And Backend Developer</p>
                  </div>
                </div>
                <div className="founder-card2">
                  <img src={founder2} alt="" />
                  <div className="founder-overlay">
                    <h3>ANKUSH DHIMAN</h3>
                    <p>Backend Developer</p>
                  </div>
                </div>
                <div className="founder-card3">
                  <img src={founder3} alt="" />
                  <div className="founder-overlay">
                    <h3>SWASTIK CHAUHAN</h3>
                    <p>Frontend Developer</p>
                  </div>
                </div>
                <div className="founder-card4">
                  <img src={founder4} alt="" />
                <div className="founder-overlay">
                    <h3>SERENA BALYAN</h3>
                    <p>Frontend Developer</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

export default Home;



