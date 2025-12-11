const express = require('express');

const {
  fakeDoctors,
  fakeServices,
  fakeAppointments,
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
} = require('../utils/fakeDatabase');

const router = express.Router();

const cleanUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  age: user.age,
  gender: user.gender,
  role: user.role,
});

const attachUser = (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (token) {
    const user = getUserFromToken(token);
    if (user) {
      req.user = user;
    }
  }
  next();
};

const requireAuth = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required (fake data mode)',
    });
  }
  next();
};

const ensureOwnAppointment = (req, res, next) => {
  if (req.user.role === 'admin') {
    return next();
  }

  const appointment = fakeAppointments.find((appt) => appt._id === req.params.id);
  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: `Appointment ${req.params.id} not found`,
    });
  }

  const isOwner =
    appointment.patient === req.user.id ||
    appointment.patientPhone === req.user.phone ||
    appointment.patientName === req.user.name;

  if (!isOwner) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to modify this appointment (fake data mode)',
    });
  }

  req.appointment = appointment;
  next();
};

router.use(attachUser);

router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Fake API is running',
    mode: 'fake-data',
  });
});

router.get('/doctors', (_req, res) => {
  res.json({
    success: true,
    count: fakeDoctors.length,
    data: {
      doctors: fakeDoctors,
    },
  });
});

router.get('/services', (_req, res) => {
  res.json({
    success: true,
    count: fakeServices.length,
    data: {
      services: fakeServices,
    },
  });
});

router.get('/services/:id', (req, res) => {
  const service = fakeServices.find((srv) => srv._id === req.params.id);
  if (!service) {
    return res.status(404).json({
      success: false,
      message: `Service ${req.params.id} not found (fake data mode)`,
    });
  }

  res.json({
    success: true,
    data: {
      service,
    },
  });
});

router.post('/auth/register', (req, res) => {
  const { name, email, password, phone, age, gender } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Name, email, and password are required in fake mode',
    });
  }

  const user = registerUser({ name, email, password, phone, age, gender });

  if (!user) {
    return res.status(409).json({
      success: false,
      message: 'User already exists in fake data mode',
    });
  }

  const token = createSession(user.id);

  res.status(201).json({
    success: true,
    message: 'User registered (fake data mode)',
    data: {
      user: cleanUser(user),
      token,
    },
  });
});

router.post('/auth/login', (req, res) => {
  const { email, password } = req.body;

  const user = getUserByEmail(email || '');
  if (!user || user.password !== password) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials (fake data mode)',
    });
  }

  const token = createSession(user.id);

  res.json({
    success: true,
    message: 'Login successful (fake data mode)',
    data: {
      user: cleanUser(user),
      token,
    },
  });
});

router.get('/auth/me', requireAuth, (req, res) => {
  res.json({
    success: true,
    data: {
      user: cleanUser(req.user),
    },
  });
});

router.post('/appointments', (req, res) => {
  const appointment = createAppointment(req.body, req.user ? req.user.id : null);

  res.status(201).json({
    success: true,
    message: 'Appointment booked (fake data mode)',
    data: {
      appointment: serializeAppointment(appointment),
    },
  });
});

router.get('/appointments', requireAuth, (req, res) => {
  const appointments =
    req.user.role === 'admin'
      ? fakeAppointments.map(serializeAppointment)
      : getAppointmentsForUser(req.user);

  res.json({
    success: true,
    count: appointments.length,
    data: {
      appointments,
    },
  });
});

router.get('/appointments/:id', requireAuth, (req, res) => {
  const appointment = fakeAppointments.find((appt) => appt._id === req.params.id);

  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: `Appointment ${req.params.id} not found`,
    });
  }

  if (
    req.user.role !== 'admin' &&
    appointment.patient !== req.user.id &&
    appointment.patientPhone !== req.user.phone
  ) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to view this appointment (fake data mode)',
    });
  }

  res.json({
    success: true,
    data: {
      appointment: serializeAppointment(appointment),
    },
  });
});

router.put('/appointments/:id', requireAuth, ensureOwnAppointment, (req, res) => {
  const appointment = updateAppointment(req.params.id, req.body);

  res.json({
    success: true,
    message: 'Appointment updated (fake data mode)',
    data: {
      appointment: serializeAppointment(appointment),
    },
  });
});

router.delete('/appointments/:id', requireAuth, ensureOwnAppointment, (req, res) => {
  deleteAppointment(req.params.id);

  res.json({
    success: true,
    message: 'Appointment deleted (fake data mode)',
  });
});

router.get('/users/:id/appointments', requireAuth, (req, res) => {
  if (req.user.id !== req.params.id && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'You can only view your own appointments (fake data mode)',
    });
  }

  const targetUser =
    req.user.role === 'admin' && req.user.id !== req.params.id
      ? getUserById(req.params.id)
      : req.user;

  if (!targetUser) {
    return res.status(404).json({
      success: false,
      message: `User ${req.params.id} not found (fake data mode)`,
    });
  }

  const appointments = getAppointmentsForUser(targetUser);

  res.json({
    success: true,
    count: appointments.length,
    data: {
      appointments,
    },
  });
});

module.exports = router;
