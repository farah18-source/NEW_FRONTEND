/**
 * Simple in-memory fake data layer used when USE_FAKE_DATA=true.
 * Provides enough behavior to unblock the frontend without MongoDB.
 */

const { randomUUID } = require('crypto');

const generateId = (prefix) => `${prefix}_${randomUUID()}`;

const fakeDoctors = [
  {
    _id: 'doc_ahmed_amer',
    name: 'Dr. Ahmed Amer',
    specialty: 'Orthodontist',
    image: 'assets/doctor-ahmed.jpg',
    bio: 'Orthodontist with a gentle approach to braces and aligners.',
    availableTimes: ['09:00 AM', '11:00 AM', '02:00 PM'],
    isActive: true,
  },
  {
    _id: 'doc_sarah_hany',
    name: 'Dr. Sarah Hany',
    specialty: 'Endodontist',
    image: 'assets/doctor-sarah.webp',
    bio: 'Specialist in painless root canal treatments.',
    availableTimes: ['10:00 AM', '01:00 PM', '03:00 PM'],
    isActive: true,
  },
  {
    _id: 'doc_youmna_galeb',
    name: 'Dr. Youmna Galeb',
    specialty: 'Pediatric Dentist',
    image: 'assets/doctor-youmna.jpg',
    bio: 'Passionate about creating a fun visit for young patients.',
    availableTimes: ['09:30 AM', '12:30 PM', '04:00 PM'],
    isActive: true,
  },
  {
    _id: 'doc_mai_mansour',
    name: 'Dr. Mai Mansour',
    specialty: 'Cosmetic Dentist',
    image: 'assets/doctor-mai.jpg',
    bio: 'Focuses on smile makeovers and whitening treatments.',
    availableTimes: ['08:30 AM', '11:30 AM', '01:30 PM'],
    isActive: true,
  },
];

const fakeServices = [
  {
    _id: 'srv_cleaning',
    name: 'Teeth Cleaning',
    description: 'Deep cleaning and polishing session.',
    category: 'General',
    image: 'assets/teeth-cleaning.jpg',
    duration: 30,
    price: 500,
    isActive: true,
  },
  {
    _id: 'srv_root_canal',
    name: 'Root Canal Therapy',
    description: 'Single tooth endodontic treatment.',
    category: 'Surgery',
    image: 'assets/root-canal-therapy.jpg',
    duration: 90,
    price: 1800,
    isActive: true,
  },
  {
    _id: 'srv_braces',
    name: 'Braces Consultation',
    description: 'Consultation appointment for orthodontic plan.',
    category: 'Orthodontics',
    image: 'assets/braces-consultation.jpg',
    duration: 45,
    price: 700,
    isActive: true,
  },
  {
    _id: 'srv_emergency',
    name: 'Emergency Care',
    description: 'Immediate attention for pain or trauma.',
    category: 'Emergency',
    image: 'assets/emergency-care.jpg',
    duration: 60,
    price: 1200,
    isActive: true,
  },
];

const fakeUsers = [
  {
    id: 'user_layla_hassan',
    name: 'Layla Hassan',
    email: 'layla@smileclinic.com',
    password: 'password123',
    phone: '01012345678',
    age: 28,
    gender: 'Female',
    role: 'patient',
  },
];

const fakeAppointments = [
  {
    _id: 'appt_welcome',
    patient: 'user_layla_hassan',
    doctor: 'doc_sarah_hany',
    service: 'srv_root_canal',
    date: new Date('2025-02-01T09:00:00Z').toISOString(),
    time: '11:00 AM',
    type: 'regular',
    patientName: 'Layla Hassan',
    patientPhone: '01012345678',
    patientAge: 28,
    patientGender: 'Female',
    notes: 'Follow up in 6 months',
    status: 'confirmed',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const sessions = new Map();

const getUserById = (id) => fakeUsers.find((user) => user.id === id);

const getUserByEmail = (email) =>
  fakeUsers.find((user) => user.email.toLowerCase() === email.toLowerCase());

const createSession = (userId) => {
  const token = `fake-${userId}-${Date.now()}`;
  sessions.set(token, userId);
  return token;
};

const getUserFromToken = (token) => {
  const userId = sessions.get(token);
  if (!userId) return null;
  return getUserById(userId);
};

const serializeDoctor = (doctor) =>
  doctor
    ? {
        _id: doctor._id,
        name: doctor.name,
        specialty: doctor.specialty,
        image: doctor.image,
        bio: doctor.bio,
        availableTimes: doctor.availableTimes,
      }
    : null;

const serializeService = (service) =>
  service
    ? {
        _id: service._id,
        name: service.name,
        description: service.description,
        category: service.category,
        duration: service.duration,
        price: service.price,
        image: service.image,
      }
    : null;

const serializeAppointment = (appointment) => {
  const doctor = fakeDoctors.find((doc) => doc._id === appointment.doctor);
  const service = fakeServices.find((srv) => srv._id === appointment.service);

  return {
    ...appointment,
    doctor: serializeDoctor(doctor) || appointment.doctor,
    service: serializeService(service) || appointment.service,
  };
};

const createAppointment = (data, patientId) => {
  const appointment = {
    _id: generateId('appt'),
    patient: patientId || data.patient || null,
    doctor: data.doctor,
    service: data.service,
    date: data.date || new Date().toISOString(),
    time: data.time || '',
    type: data.type || 'regular',
    patientName: data.patientName,
    patientPhone: data.patientPhone,
    patientAge: data.patientAge,
    patientGender: data.patientGender,
    notes: data.notes || '',
    emergencyType: data.emergencyType || null,
    emergencyDescription: data.emergencyDescription || '',
    status: data.status || 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  fakeAppointments.push(appointment);
  return appointment;
};

const updateAppointment = (id, updates) => {
  const index = fakeAppointments.findIndex((appt) => appt._id === id);
  if (index === -1) return null;

  fakeAppointments[index] = {
    ...fakeAppointments[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  return fakeAppointments[index];
};

const deleteAppointment = (id) => {
  const index = fakeAppointments.findIndex((appt) => appt._id === id);
  if (index === -1) return false;
  fakeAppointments.splice(index, 1);
  return true;
};

const registerUser = ({ name, email, password, phone, age, gender }) => {
  if (getUserByEmail(email)) {
    return null;
  }

  const user = {
    id: generateId('user'),
    name,
    email,
    password,
    phone,
    age,
    gender,
    role: 'patient',
  };

  fakeUsers.push(user);
  return user;
};

const getAppointmentsForUser = (user) => {
  if (!user) return [];

  return fakeAppointments
    .filter(
      (appt) =>
        appt.patient === user.id ||
        (user.phone && appt.patientPhone === user.phone) ||
        (user.name && appt.patientName === user.name)
    )
    .map(serializeAppointment);
};

module.exports = {
  fakeDoctors,
  fakeServices,
  fakeUsers,
  fakeAppointments,
  sessions,
  createAppointment,
  updateAppointment,
  deleteAppointment,
  registerUser,
  createSession,
  getUserFromToken,
  getAppointmentsForUser,
  serializeAppointment,
  getUserByEmail,
  getUserById,
};
