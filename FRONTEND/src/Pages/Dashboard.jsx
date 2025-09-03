'use client'
import  { useEffect, useState } from "react"
import { MdSpaceDashboard } from "react-icons/md"
import { FaBell, FaHome, FaUser } from "react-icons/fa"
import { BsPersonCircle } from "react-icons/bs"
import { IoCarSportSharp } from "react-icons/io5"
import { CircularProgressbar } from "react-circular-progressbar"
import "react-circular-progressbar/dist/styles.css"
import axios from 'axios'
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts"

export default function Dashboard() {
  const [isOpen, setIsOpen] = useState(true)
  const toggleSidebar = () => setIsOpen(!isOpen)

  const totalParkings = 100
  const [occupiedParkings, setOccupiedParkings] = useState(0)
  const [availableParkings, setAvailableParkings] = useState(totalParkings)

  const [currentOccupiedPercentage, setCurrentOccupiedPercentage] = useState(0)
  const [currentAvailablePercentage, setCurrentAvailablePercentage] = useState(100)
  const [currentTotalParkings, setCurrentTotalParkings] = useState(totalParkings)

  const [requests, setRequests] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedUser, setSelectedUser] = useState(null)
  const [showUserModal, setShowUserModal] = useState(false)

  const [revenueData, setRevenueData] = useState([
    { month: "Jan", revenue: 0 },
    { month: "Feb", revenue: 0 },
    { month: "Mar", revenue: 0 },
    { month: "Apr", revenue: 0 },
    { month: "May", revenue: 0 },
    { month: "Jun", revenue: 0 },
    { month: "Jul", revenue: 0 },
    { month: "Aug", revenue: 0 },
    { month: "Sep", revenue: 0 },
    { month: "Oct", revenue: 0 },
    { month: "Nov", revenue: 0 },
    { month: "Dec", revenue: 0 },
  ])

  const [weeklyRevenueData, setWeeklyRevenueData] = useState([
    { day: "Mon", revenue: 0 },
    { day: "Tue", revenue: 0 },
    { day: "Wed", revenue: 0 },
    { day: "Thu", revenue: 0 },
    { day: "Fri", revenue: 0 },
    { day: "Sat", revenue: 0 },
    { day: "Sun", revenue: 0 },
  ])

  const [vehicleData, setVehicleData] = useState([
    { type: "Car", count: 0, total: 35 },
    { type: "Bike", count: 0, total: 25 },
    { type: "Truck", count: 0, total: 10 },
    { type: "Van", count: 0, total: 20 },
    { type: "Bus", count: 0, total: 10 },
  ])

  useEffect(() => {
    fetchParkingRequests()
  }, [])
 

  useEffect(() => {
    const occupiedPercentage = (occupiedParkings / totalParkings) * 100
    const availablePercentage = (availableParkings / totalParkings) * 100

    setCurrentOccupiedPercentage(occupiedPercentage)
    setCurrentAvailablePercentage(availablePercentage)
    setCurrentTotalParkings(totalParkings)
  }, [occupiedParkings, availableParkings])

  const fetchParkingRequests = async () => {
    try {
      const response = await axios.get('http://localhost:3300/parking-requests')
      setRequests(response.data)
      updateOccupancy(response.data)
      updateVehicleData(response.data)
      updateRevenueData(response.data)
    } catch (error) {
      console.error('Error fetching parking requests:', error)
    }
  }
  const handleAccept = async (id) => {
    try {
      if (!id || typeof id !== 'string') {
        console.error('Invalid ID provided for accepting request:', id)
        return
      }
      await axios.put(`http://localhost:3300/parking-requests/${id}`, { status: 'accepted' })
      fetchParkingRequests()
    } catch (error) {
      console.error('Error accepting parking request:', error)
    }
  }

  const handleReject = async (id) => {
    try {
      if (!id || typeof id !== 'string') {
        console.error('Invalid ID provided for rejecting request:', id)
        return
      }
      await axios.put(`http://localhost:3300/parking-requests/${id}`, { status: 'rejected' })
      fetchParkingRequests()
    } catch (error) {
      console.error('Error rejecting parking request:', error)
    }
  }

  const handleDelete = async (id) => {
    try {
      if (!id || typeof id !== 'string') {
        console.error('Invalid ID provided for deleting request:', id)
        return
      }
      await axios.delete(`http://localhost:3300/parking-requests/${id}`)
      fetchParkingRequests()
    } catch (error) {
      console.error('Error deleting parking request:', error)
    }
  }

  const updateOccupancy = (updatedRequests) => {
    const acceptedRequests = updatedRequests.filter(request => request.status === 'accepted')
    setOccupiedParkings(acceptedRequests.length)
    setAvailableParkings(totalParkings - acceptedRequests.length)
  }

  const updateVehicleData = (updatedRequests) => {
    const acceptedRequests = updatedRequests.filter(request => request.status === 'accepted')
    const newVehicleData = vehicleData.map(vehicle => ({
      ...vehicle,
      count: acceptedRequests.filter(request => request.vehicleType === vehicle.type).length
    }))
    setVehicleData(newVehicleData)
  }

  const updateRevenueData = (updatedRequests) => {
    const acceptedRequests = updatedRequests.filter(request => request.status === 'accepted')
    
    
    const newRevenueData = revenueData.map(month => ({
      ...month,
      revenue: acceptedRequests
        .filter(request => new Date(request.createdAt).getMonth() === revenueData.findIndex(m => m.month === month.month))
        .reduce((sum, request) => sum + request.price, 0)
    }))
    setRevenueData(newRevenueData)

    
    const newWeeklyRevenueData = weeklyRevenueData.map(day => ({
      ...day,
      revenue: acceptedRequests
        .filter(request => new Date(request.createdAt).getDay() === weeklyRevenueData.findIndex(d => d.day === day.day))
        .reduce((sum, request) => sum + request.price, 0)
    }))
    setWeeklyRevenueData(newWeeklyRevenueData)
  }


  const filteredRequests = requests.filter(request =>
    request.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    request.vehicleNumber.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const pieChartData = [
    { name: "Occupied", value: occupiedParkings },
    { name: "Available", value: availableParkings },
  ]

  const COLORS = ["#6558D2", "#E0BBE4"]

  const renderLabel = ({ name, percent }) => {
    return `${name}: ${(percent * 100).toFixed(0)}%`
  }
  return (
    <div className="flex h-screen bg-gray-100">
      
      <div className={`${isOpen ? 'w-64' : 'w-20'} bg-[#041748] text-white transition-all duration-300 ease-in-out`}>
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-2">
            <IoCarSportSharp className="text-3xl text-[#00B7D9]" />
            {isOpen && <h2 className="text-xl font-bold">PARK+</h2>}
          </div>
          <button onClick={toggleSidebar} className="text-white focus:outline-none">
            {isOpen ? '←' : '→'}
          </button>
        </div>
        <nav className="mt-8">
          <a href="#" className="flex items-center px-4 py-2 hover:bg-[#00B7D9] transition-colors">
            <FaHome className="mr-2" />
            {isOpen && <span>Home</span>}
          </a>
          <a href="#" className="flex items-center px-4 py-2 hover:bg-[#00B7D9] transition-colors">
            <FaUser className="mr-2" />
            {isOpen && <span>Profile</span>}
          </a>
          <a href="#" className="flex items-center px-4 py-2 hover:bg-[#00B7D9] transition-colors">
            <FaBell className="mr-2" />
            {isOpen && <span>Notifications</span>}
          </a>
        </nav>
      </div>

      
      <div className="flex-1 overflow-auto">

        <header className="bg-black text-white p-4 flex justify-between items-center">
          <div className="flex items-center">
            <MdSpaceDashboard className="text-4xl mr-2" />
            <h3 className="text-2xl font-bold">Dashboard</h3>
          </div>
          <div className="flex items-center space-x-4">
            <button className="text-2xl text-[#00B7D9] hover:text-white transition-colors">
              <FaBell />
            </button>
            <button className="text-2xl text-white hover:text-[#00B7D9] transition-colors">
              <BsPersonCircle />
            </button>
          </div>
        </header>


        <div className="p-6">

          <div className="bg-white text-black p-6 rounded-lg shadow-md border-4 border-[#0773ef] mb-6">
            <h1 className="text-3xl font-bold mb-2">Welcome Provider</h1>
            <p className="text-gray-600">
              Park+ your comprehensive tool for managing parking spaces efficiently, tracking occupancy in real-time, and optimizing your services.
            </p>
          </div>

          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-white p-4 rounded-lg shadow-md border-4 border-black">
              <h2 className="text-4xl font-bold text-[#4f9df5] mb-2">{Math.round(currentTotalParkings)}</h2>
              <h4 className="text-lg text-[#000] font-semibold">Total Parkings</h4>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-md border-4 border-red-500 flex justify-between items-center">
              <div>
                <h4 className="text-lg font-semibold text-red-500">Occupied</h4>
              </div>
              <div className="w-20 h-20">
                <CircularProgressbar
                  value={currentOccupiedPercentage}
                  text={`${Math.round(currentOccupiedPercentage)}%`}
                  styles={{
                    path: { stroke: 'red' },
                    text: { fill: 'red', fontSize: '20px' },
                  }}
                />
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-md border-4 border-cyan-700 flex justify-between items-center">
              <div>
                <h4 className="text-lg font-semibold text-cyan-700">Available</h4>
              </div>
              <div className="w-20 h-20">
                <CircularProgressbar
                  value={currentAvailablePercentage}
                  text={`${Math.round(currentAvailablePercentage)}%`}
                  styles={{
                    path: { stroke: 'darkcyan' },
                    text: { fill: 'darkcyan', fontSize: '20px' },
                  }}
                />
              </div>
            </div>
          </div>

          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="bg-white p-4 rounded-lg shadow-md border-4 border-[#0773ef]">
              <h2 className="text-xl font-bold mb-4">Parking Status</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={renderLabel}
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="bg-white text-[#000] p-4 rounded-lg shadow-md border-4 border-[#0773ef] overflow-auto max-h-96 mb-6">
            <h2 className="text-xl font-bold mb-4">New Requests</h2>
            <input
              type="text"
              placeholder="Search by name or vehicle number"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-2 mb-4 border rounded"
            />
            <table className="w-full">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-2 text-left">Name</th>
                  <th className="p-2 text-left">Vehicle</th>
                  <th className="p-2 text-left">Duration</th>
                  <th className="p-2 text-left">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((request) => (
                  <tr key={request._id} className="border-b">
                    <td className="p-2">{request.name}</td>
                    <td className="p-2">{request.vehicleNumber}</td>
                    <td className="p-2">{request.duration} hours</td>
                    <td className="p-2">
                      {request.status === 'pending' && (
                        <>
                          <button onClick={() => handleAccept(request._id)} className="bg-green-500 text-white px-2 py-1 rounded mr-2 hover:bg-green-600">
                            Accept
                          </button>
                          <button onClick={() => handleReject(request._id)} className="bg-red-500 text-white px-2 py-1 rounded mr-2 hover:bg-red-600">
                            Reject
                          </button>
                        </>
                      )}
                      {request.status === 'accepted' && <span className="text-green-500 mr-2">Accepted</span>}
                      {request.status === 'rejected' && <span className="text-red-500 mr-2">Rejected</span>}
                      <button onClick={() => {
                        setSelectedUser(request)
                        setShowUserModal(true)
                      }} className="bg-blue-500 text-white px-2 py-1 rounded mr-2 hover:bg-blue-600">
                        View
                      </button>
                      <button onClick={() => handleDelete(request._id)} className="bg-gray-500 text-white px-2 py-1 rounded hover:bg-gray-600">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          </div>


          <div className="bg-white p-4 rounded-lg shadow-md border-4 border-[#0773ef] mb-6">
            <h2 className="text-xl font-bold mb-4">Parking Usage</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={vehicleData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="type" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" name="Occupied" fill="#387cca" radius={[10, 10, 0, 0]} />
                  <Bar dataKey="total" name="Total" fill="#82ca9d" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>


          <h2 className="text-2xl font-bold mb-4">Revenue Overview</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-4 rounded-lg shadow-md border-4 border-[#0773ef]">
              <h3 className="text-xl font-bold mb-4 text-purple-600">Monthly Revenue</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="revenue" stroke="#8884d8" activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-md border-4 border-[#0773ef]">
              <h3 className="text-xl font-bold mb-4 text-green-600">Weekly Revenue</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weeklyRevenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="revenue" stroke="#82ca9d" activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </div>

      
      {showUserModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 text-black flex justify-center items-center">
          <div className="bg-white p-6 rounded-lg max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">User Details</h2>
            <p><strong>Name:</strong> {selectedUser.name}</p>
            <p><strong>Phone:</strong> {selectedUser.phoneNo}</p>
            <p><strong>Vehicle Type:</strong> {selectedUser.vehicleType}</p>
            <p><strong>Vehicle Number:</strong> {selectedUser.vehicleNumber}</p>
            <p><strong>Duration:</strong> {selectedUser.duration} hours</p>
            <p><strong>Price:</strong> ${selectedUser.price}</p>
            <p><strong>Area:</strong> {selectedUser.area}</p>
            <p><strong>Address:</strong> {selectedUser.address}</p>
            <p><strong>ID Proof Number:</strong> {selectedUser.idProofNumber}</p>
            <p><strong>Status:</strong> {selectedUser.status}</p>
            <button
              onClick={() => setShowUserModal(false)}
              className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
