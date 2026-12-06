import User, { COURSES } from '../models/User.js';
import { signToken } from '../middleware/auth.js';

const publicUser = (u) => ({ id: u._id, name: u.name, mobile: u.mobile, course: u.course, role: u.role });

export async function register(req, res, next) {
  try {
    const { name, mobile, course, password } = req.body;
    if (!name || name.trim().length < 2) return res.status(400).json({ message: 'Please enter your full name' });
    if (!/^[6-9]\d{9}$/.test(mobile || '')) return res.status(400).json({ message: 'Enter a valid 10-digit mobile number' });
    if (!COURSES.includes(course)) return res.status(400).json({ message: 'Please choose a course' });
    if (!password || password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });

    const exists = await User.findOne({ mobile });
    if (exists) return res.status(409).json({ message: 'This mobile number is already registered. Please login' });

    const user = await User.create({ name: name.trim(), mobile, course, password });
    res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { mobile, password } = req.body;
    const user = await User.findOne({ mobile }).select('+password');
    if (!user || !(await user.comparePassword(password || ''))) {
      return res.status(401).json({ message: 'Wrong mobile number or password' });
    }
    res.json({ token: signToken(user._id), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
}

export function me(req, res) {
  res.json({ user: publicUser(req.user) });
}

export function courses(req, res) {
  res.json({ courses: COURSES });
}
