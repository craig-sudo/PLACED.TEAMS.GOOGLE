import { Job, Invoice, Estimate, Activity, Lead, SafetyIncident, ToolboxTalk } from '../types';

export const mockJobs: Job[] = [
    { 
        id: 'job-1', 
        title: '123 Main St - Decking', 
        client: 'John Doe', 
        status: 'In Progress',
        description: 'Construct a new 200 sq. ft. composite deck with railings.',
        location: '123 Main St, Anytown, USA',
        priority: 'High',
        estimates: [{ id: 'est-101', client: 'John Doe', amount: 8000, expiryDate: '2024-08-15', status: 'Accepted' }],
        invoices: [
            { id: 'inv-101', client: 'John Doe', amount: 4000, dueDate: '2024-07-20', status: 'Paid' },
            { id: 'inv-103', client: 'John Doe', amount: 4000, dueDate: '2024-08-20', status: 'Sent' }
        ],
        materialsUsed: [
            { id: 'mat-1', item: 'Composite Decking (sq ft)', quantity: 200, cost: 2400 },
            { id: 'mat-2', item: 'Railings (linear ft)', quantity: 60, cost: 900 },
        ],
        hoursLogged: [
            { id: 'hr-1', date: '2024-07-15', hours: 8, notes: 'Framing' },
            { id: 'hr-2', date: '2024-07-16', hours: 6, notes: 'Decking installation' },
        ],
        weeklyReports: [
            { id: 'rep-1', date: '2024-07-12', summary: 'Project started, framing is 50% complete.', author: 'Alex Rivera' }
        ],
        toolLog: [
            { id: 'tool-1', name: 'Miter Saw', condition: 'Good', notes: 'On-site' },
            { id: 'tool-2', name: 'Drill Set', condition: 'Fair', notes: 'Battery #2 needs replacement' }
        ],
        materialOrders: [
            { id: 'mo-1', item: 'Fasteners', quantity: 500, supplier: 'BuildStuff Inc.', status: 'Delivered' }
        ]
    },
    { 
        id: 'job-2', 
        title: '456 Oak Ave - Kitchen Remodel', 
        client: 'Jane Smith', 
        status: 'In Progress',
        description: 'Complete gut and remodel of the main kitchen. Includes new cabinets, countertops, and appliances.',
        location: '456 Oak Ave, Anytown, USA',
        priority: 'High',
        estimates: [{ id: 'est-104', client: 'Jane Smith', amount: 25000, expiryDate: '2024-08-30', status: 'Sent' }],
        invoices: [{ id: 'inv-105', client: 'Jane Smith', amount: 10000, dueDate: '2024-07-15', status: 'Overdue' }],
        materialsUsed: [],
        hoursLogged: [
            { id: 'hr-3', date: '2024-07-18', hours: 8, notes: 'Demolition' },
        ],
        weeklyReports: [],
        toolLog: [],
        materialOrders: [
             { id: 'mo-2', item: 'Kitchen Cabinets', quantity: 15, supplier: 'Cabinet World', status: 'Ordered' }
        ]
    },
    { 
        id: 'job-3', 
        title: '789 Pine Ln - Bathroom Fit-out', 
        client: 'Sam Wilson', 
        status: 'To Do',
        description: 'Installation of new vanity, toilet, and shower unit in the guest bathroom.',
        location: '789 Pine Ln, Anytown, USA',
        priority: 'Medium',
        estimates: [],
        invoices: [],
        materialsUsed: [],
        hoursLogged: [],
        weeklyReports: [],
        toolLog: [],
        materialOrders: []
    },
    { 
        id: 'job-4', 
        title: '101 Maple Dr - Foundation Repair', 
        client: 'Emily Brown', 
        status: 'On Hold',
        description: 'Pending structural engineer report before proceeding with crack repairs.',
        location: '101 Maple Dr, Anytown, USA',
        priority: 'Medium',
        estimates: [],
        invoices: [],
        materialsUsed: [],
        hoursLogged: [],
        weeklyReports: [],
        toolLog: [],
        materialOrders: []
    },
    { 
        id: 'job-5', 
        title: '212 Birch Rd - Full Repaint', 
        client: 'Michael Johnson', 
        status: 'To Do',
        description: 'Interior repaint of all walls and ceilings in a 3-bedroom house.',
        location: '212 Birch Rd, Anytown, USA',
        priority: 'Low',
        estimates: [],
        invoices: [],
        materialsUsed: [],
        hoursLogged: [],
        weeklyReports: [],
        toolLog: [],
        materialOrders: []
    },
    { 
        id: 'job-6', 
        title: '333 Cedar Ct - Roof Replacement', 
        client: 'Chris Lee', 
        status: 'Completed',
        description: 'Full tear-off and replacement of asphalt shingle roof.',
        location: '333 Cedar Ct, Anytown, USA',
        priority: 'High',
        estimates: [{ id: 'est-102', client: 'Chris Lee', amount: 12500, expiryDate: '2024-06-01', status: 'Accepted' }],
        invoices: [{ id: 'inv-102', client: 'Chris Lee', amount: 12500, dueDate: '2024-07-01', status: 'Paid' }],
        materialsUsed: [],
        hoursLogged: [],
        weeklyReports: [],
        toolLog: [],
        materialOrders: []
    },
];

export const mockInvoices: Invoice[] = [
    { id: 'inv-001', client: 'Jane Smith', amount: 15000, dueDate: '2024-08-01', status: 'Sent' },
    { id: 'inv-002', client: 'John Doe', amount: 7500, dueDate: '2024-07-20', status: 'Paid' },
    { id: 'inv-003', client: 'Sam Wilson', amount: 22000, dueDate: '2024-07-15', status: 'Overdue' },
    { id: 'inv-004', client: 'Emily Brown', amount: 9500, dueDate: '2024-08-10', status: 'Draft' },
    { id: 'inv-005', client: 'Michael Johnson', amount: 5000, dueDate: '2024-06-30', status: 'Paid' },
];

export const mockEstimates: Estimate[] = [
    { id: 'est-001', client: 'New Client Inc.', amount: 35000, expiryDate: '2024-08-15', status: 'Sent' },
    { id: 'est-002', client: 'Existing Biz LLC', amount: 12000, expiryDate: '2024-07-30', status: 'Accepted' },
    { id: 'est-003', client: 'Startup Co.', amount: 8000, expiryDate: '2024-07-25', status: 'Declined' },
];

export const mockActivities: Activity[] = [
    { id: 1, user: 'Alex Rivera', action: 'created Invoice #inv-004 for Emily Brown.', timestamp: '2 hours ago' },
    { id: 2, user: 'Alex Rivera', action: 'moved Job "333 Cedar Ct" to Completed.', timestamp: '1 day ago' },
    { id: 3, user: 'Team Member', action: 'uploaded a new site photo for "123 Main St".', timestamp: '1 day ago' },
    { id: 4, user: 'Alex Rivera', action: 'accepted Estimate #est-002.', timestamp: '3 days ago' },
];

export const mockLeads: Lead[] = [
    { id: 'lead-1', name: 'Bill Thompson', email: 'bill.t@example.com', status: 'New', source: 'Website Form' },
    { id: 'lead-2', name: 'Sarah Jenkins', email: 's.jenkins@example.com', status: 'Contacted', source: 'Referral' },
    { id: 'lead-3', name: 'Constructo Corp', email: 'contact@constructo.com', status: 'Qualified', source: 'Cold Call' },
    { id: 'lead-4', name: 'Home Renovations Inc.', email: 'info@homereno.com', status: 'Lost', source: 'Website Form' },
];

export const mockSafetyIncidents: SafetyIncident[] = [
    { id: 'si-1', date: '2024-07-16', jobId: 'job-1', jobTitle: '123 Main St - Decking', description: 'Minor cut on hand from sharp edge of decking material. First aid administered.', severity: 'Low', reportedBy: 'Alex Rivera' },
    { id: 'si-2', date: '2024-07-18', jobId: 'job-2', jobTitle: '456 Oak Ave - Kitchen Remodel', description: 'Worker slipped on dusty floor during demolition. No injury.', severity: 'Low', reportedBy: 'Alex Rivera' },
];

export const mockToolboxTalks: ToolboxTalk[] = [
    { id: 'tbt-1', topic: 'Ladder Safety', points: ['Inspect ladder before each use.', 'Maintain three points of contact.', 'Set up on a stable, level surface.', 'Do not overreach.'] },
    { id: 'tbt-2', topic: 'Personal Protective Equipment (PPE)', points: ['Hard hats are mandatory on all sites.', 'Safety glasses or goggles must be worn during cutting/drilling.', 'Wear appropriate gloves for the task.', 'High-visibility vests are required in high-traffic areas.'] },
    { id: 'tbt-3', topic: 'Hazard Communication', points: ['Know the location of Safety Data Sheets (SDS).', 'Read labels on chemical containers before use.', 'Understand the pictograms representing hazards.'] },
];
