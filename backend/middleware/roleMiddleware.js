export const admin = (req, res, next) => {
  if (req.user && req.user.role === 'ADMIN') {
    next();
  } else {
    res.status(401).json({ message: 'Not authorized as an admin' });
  }
};

export const faculty = (req, res, next) => {
  if (req.user && req.user.role === 'FACULTY') {
    next();
  } else {
    res.status(401).json({ message: 'Not authorized as faculty' });
  }
};

export const student = (req, res, next) => {
  if (req.user && req.user.role === 'STUDENT') {
    next();
  } else {
    res.status(401).json({ message: 'Not authorized as student' });
  }
};
