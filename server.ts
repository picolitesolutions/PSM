import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import knex from 'knex';

dotenv.config();

const app = express();
const PORT = 3000;

// Database Connection
const useMariaDB = process.env.DB_TYPE === 'mariadb';

// Mock Database for Preview (to avoid GLIBC errors with native modules)
const mockDb: any = {
  customers: [
    { id: 1, name: 'PT. INDOFOOD SUKSES MAKMUR', address: 'Sudirman Plaza, Jakarta Pusat', type: 'VIP' },
    { id: 2, name: 'CV. WARNA WARNI CERIA', address: 'Jl. Panjang No. 88, Jakarta Barat', type: 'Regular' }
  ],
  installations: [],
  service_requests: [],
  settings: [
    { id: 1, type: 'brand', name: 'FLORA - KM512i (Solvent)', brand: 'FLORA', series: 'KM512i', inkType: 'Solvent', status: 'Active' },
    { id: 2, type: 'brand', name: 'JWEI - LST0604 (None)', brand: 'JWEI', series: 'LST0604', inkType: 'None', status: 'Active' },
    { id: 3, type: 'employee', name: 'Joko', role: 'Technician', status: 'Active' },
    { id: 4, type: 'service-type', name: 'Site Preparation', status: 'Active' },
    { id: 5, type: 'service-type', name: 'Installation & Commissioning', status: 'Active' },
    { id: 6, type: 'service-type', name: 'Training (Hardware & Software)', status: 'Active' },
    { id: 7, type: 'service-type', name: 'Maintenance', status: 'Active' },
    { id: 8, type: 'service-type', name: 'Repair', status: 'Active' },
    { id: 9, type: 'service-type', name: 'ICC Calibration Service', status: 'Active' },
    { id: 10, type: 'service-type', name: 'Overhaul', status: 'Active' },
    { id: 11, type: 'service-type', name: 'Unit Relocation', status: 'Active' },
    { id: 12, type: 'method', name: 'Remote Service', status: 'Active' },
    { id: 13, type: 'method', name: 'Onsite Service', status: 'Active' },
    { id: 14, type: 'method', name: 'Pick-Up & Return', status: 'Active' },
    { id: 15, type: 'method', name: 'Carry-in Service', status: 'Active' },
    { id: 16, type: 'priority', name: 'High', status: 'Active' },
    { id: 17, type: 'priority', name: 'Medium High', status: 'Active' },
    { id: 18, type: 'priority', name: 'Medium', status: 'Active' },
    { id: 19, type: 'priority', name: 'Low', status: 'Active' },
    { id: 20, type: 'priority', name: 'Project', status: 'Active' },
    { id: 21, type: 'printhead-type', brand: 'Konica Minolta', name: '512i', inkType: 'Solvent', status: 'Active' },
    { id: 22, type: 'printhead-type', brand: 'Konica Minolta', name: '1024i', inkType: 'UV', status: 'Active' },
    { id: 23, type: 'printhead-type', brand: 'Kyocera', name: 'KJ4A', inkType: 'UV', status: 'Active' },
    { id: 24, type: 'printhead-type', brand: 'Ricoh', name: 'Gen5', inkType: 'UV', status: 'Active' },
    { id: 25, type: 'printhead-type', brand: 'Epson', name: 'i3200', inkType: 'Sublimation', status: 'Active' }
  ],
  users: [
    { id: 1, employeeId: 3, name: 'Joko', email: 'joko@flora.com', role: 'Teknisi', status: 'Active' }
  ]
};

let db: any;

if (useMariaDB) {
  db = knex({
    client: 'mysql2',
    connection: {
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'service_app',
    },
  });

  // Test connection
  db.raw('SELECT 1').then(() => {
    console.log('MariaDB connected successfully');
  }).catch(err => {
    console.error('MariaDB connection failed. Ensure MariaDB is running and credentials are correct in .env');
    console.error(err.message);
  });
} else {
  console.log('Using Mock Database for Preview Mode (No native modules required)');
}

app.use(cors());
app.use(express.json());

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: useMariaDB ? 'mariadb' : 'mock' });
});

// Example route for customers
app.get('/api/customers', async (req, res) => {
  if (useMariaDB) {
    try {
      const customers = await db('customers').select('*');
      res.json(customers);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch customers' });
    }
  } else {
    res.json(mockDb.customers);
  }
});

// Example route for installations
app.get('/api/installations', async (req, res) => {
  if (useMariaDB) {
    try {
      const installations = await db('installations').select('*');
      res.json(installations);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch installations' });
    }
  } else {
    res.json(mockDb.installations);
  }
});

// Save New Installation
app.post('/api/installations', async (req, res) => {
  if (useMariaDB) {
    try {
      const [id] = await db('installations').insert(req.body);
      res.json({ id, ...req.body });
    } catch (error) {
      res.status(500).json({ error: 'Failed to save installation' });
    }
  } else {
    const newItem = { id: mockDb.installations.length + 1, ...req.body };
    mockDb.installations.push(newItem);
    res.json(newItem);
  }
});

// Save New Service Request
app.post('/api/service-requests', async (req, res) => {
  if (useMariaDB) {
    try {
      const [id] = await db('service_requests').insert(req.body);
      res.json({ id, ...req.body });
    } catch (error) {
      res.status(500).json({ error: 'Failed to save service request' });
    }
  } else {
    const newItem = { id: mockDb.service_requests.length + 1, ...req.body };
    mockDb.service_requests.push(newItem);
    res.json(newItem);
  }
});

// Generic Settings Routes
app.get('/api/users', async (req, res) => {
  if (useMariaDB) {
    try {
      const users = await db('users').select('*');
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch users' });
    }
  } else {
    res.json(mockDb.users);
  }
});

app.post('/api/users', async (req, res) => {
  if (useMariaDB) {
    try {
      const [id] = await db('users').insert(req.body);
      res.json({ id, ...req.body });
    } catch (error) {
      res.status(500).json({ error: 'Failed to create user' });
    }
  } else {
    const newUser = { id: mockDb.users.length + 1, ...req.body };
    mockDb.users.push(newUser);
    res.json(newUser);
  }
});

app.put('/api/users/:id', async (req, res) => {
  const { id } = req.params;
  if (useMariaDB) {
    try {
      await db('users').where({ id }).update(req.body);
      res.json({ id, ...req.body });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update user' });
    }
  } else {
    const index = mockDb.users.findIndex((u: any) => u.id === parseInt(id));
    if (index !== -1) {
      mockDb.users[index] = { ...mockDb.users[index], ...req.body };
      res.json(mockDb.users[index]);
    } else {
      res.status(404).json({ error: 'User not found' });
    }
  }
});

app.get('/api/settings/:type', async (req, res) => {
  const { type } = req.params;
  if (useMariaDB) {
    try {
      const items = await db('settings').where({ type }).select('*');
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: `Failed to fetch ${type}` });
    }
  } else {
    const items = mockDb.settings.filter((s: any) => s.type === type);
    res.json(items);
  }
});

app.post('/api/settings/:type', async (req, res) => {
  const { type } = req.params;
  if (useMariaDB) {
    try {
      const [id] = await db('settings').insert({ ...req.body, type });
      res.json({ id, ...req.body, type });
    } catch (error) {
      res.status(500).json({ error: `Failed to save ${type}` });
    }
  } else {
    const newItem = { id: mockDb.settings.length + 1, ...req.body, type };
    mockDb.settings.push(newItem);
    res.json(newItem);
  }
});

app.put('/api/settings/:type/:id', async (req, res) => {
  const { type, id } = req.params;
  if (useMariaDB) {
    try {
      await db('settings').where({ id, type }).update(req.body);
      res.json({ id, ...req.body, type });
    } catch (error) {
      res.status(500).json({ error: `Failed to update ${type}` });
    }
  } else {
    const index = mockDb.settings.findIndex((s: any) => s.id === parseInt(id) && s.type === type);
    if (index !== -1) {
      mockDb.settings[index] = { ...mockDb.settings[index], ...req.body };
      res.json(mockDb.settings[index]);
    } else {
      res.status(404).json({ error: 'Item not found' });
    }
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
