const resourcesData = [
    {
        id: 1,
        name: "Alan Turing Lab",
        category: "Laboratory",
        capacity: 40,
        location: "Block A, 2nd Floor",
        facilities: "Computers, Projector, Whiteboard",
        status: "Available",
        image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&q=80"
    },
    {
        id: 2,
        name: "Seminar Hall 1",
        category: "Seminar Hall",
        capacity: 120,
        location: "Main Building, Ground Floor",
        facilities: "Projector, Audio System, AC",
        status: "Booked",
        image: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=400&q=80"
    },
    {
        id: 3,
        name: "Study Cabin B-12",
        category: "Study Cabin",
        capacity: 4,
        location: "Library, 1st Floor",
        facilities: "Power outlets, Wi-Fi",
        status: "Available",
        image: "https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?w=400&q=80"
    },
    {
        id: 4,
        name: "Conference Room Alpha",
        category: "Conference Room",
        capacity: 20,
        location: "Admin Block, 3rd Floor",
        facilities: "Video Conferencing, Whiteboard",
        status: "Available",
        image: "https://images.unsplash.com/photo-1503423571797-2d2bb372094a?w=400&q=80"
    }
];

const bookingsData = [
    {
        id: 101,
        resourceName: "Alan Turing Lab",
        date: "2023-10-25",
        startTime: "10:00",
        endTime: "12:00",
        status: "Active"
    },
    {
        id: 102,
        resourceName: "Study Cabin B-12",
        date: "2023-10-26",
        startTime: "14:00",
        endTime: "16:00",
        status: "Upcoming"
    }
];

const usersData = [
    {
        id: 1,
        name: "Alice Johnson",
        role: "Student",
        email: "alice@student.campus.edu",
        department: "CSE"
    },
    {
        id: 2,
        name: "Dr. Bob Smith",
        role: "Faculty",
        email: "bob@campus.edu",
        department: "ECE"
    }
];
