const defaultResourcesData = [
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

const defaultUsersData = [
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
    },
    {
        id: 3,
        name: "Raj Patel",
        role: "Student",
        email: "raj@student.campus.edu",
        department: "CSE"
    }
];

function loadResources(){
    var stored=localStorage.getItem("cr_resources_data");
    if (stored){
        try{ 
            return JSON.parse(stored); 
        } 
        catch(e) {}
    }
    localStorage.setItem("cr_resources_data",JSON.stringify(defaultResourcesData));
    return defaultResourcesData;
}

function saveResources(data){
    localStorage.setItem("cr_resources_data",JSON.stringify(data));
}

function loadUsers(){
    var stored=localStorage.getItem("cr_users_data");
    if (stored){
        try{ 
            return JSON.parse(stored); 
        } 
        catch(e) {}
    }
    localStorage.setItem("cr_users_data",JSON.stringify(defaultUsersData));
    return defaultUsersData;
}

function saveUsers(data){
    localStorage.setItem("cr_users_data",JSON.stringify(data));
}
var resourcesData=loadResources();
var usersData=loadUsers();

const defaultBookingsData = [
    {
        id: 101,
        resourceName: "Study Cabin B-12",
        date: "Oct 26",
        startTime: "14:00",
        endTime: "16:00",
        status: "Active"
    },
    {
        id: 102,
        resourceName: "Alan Turing Lab",
        date: "Oct 28",
        startTime: "10:00",
        endTime: "12:00",
        status: "Upcoming"
    },
    {
        id: 103,
        resourceName: "Conference Room Alpha",
        date: "Oct 30",
        startTime: "09:00",
        endTime: "11:00",
        status: "Upcoming"
    }
];

function loadBookings(){
    var stored=localStorage.getItem("cr_bookings_data");
    if (stored){
        try{ 
            return JSON.parse(stored); 
        } 
        catch(e) {}
    }
    localStorage.setItem("cr_bookings_data",JSON.stringify(defaultBookingsData));
    return defaultBookingsData;
}

function saveBookings(data){
    localStorage.setItem("cr_bookings_data",JSON.stringify(data));
}

var bookingsData = loadBookings();

const bookingHistoryData = [
    { 
        id: "#105", 
        resourceName: "Conference Room Alpha", 
        date: "2023-10-15", 
        time: "09:00 - 11:00", 
        status: "Completed" 
    },
    { 
        id: "#104", 
        resourceName: "Alan Turing Lab", 
        date: "2023-10-10", 
        time: "13:00 - 15:00", 
        status: "Completed" 
    },
    { 
        id: "#100", 
        resourceName: "Seminar Hall 1", 
        date: "2023-10-05", 
        time: "10:00 - 12:00", 
        status: "Cancelled" 
    },
    { 
        id: "#098", 
        resourceName: "Study Cabin B-12", 
        date: "2023-09-28", 
        time: "14:00 - 16:00", 
        status: "Completed" 
    }
];

const popularResourcesData = [
    { 
        name: "Seminar Hall 1", 
        category: "Seminar Hall", 
        bookingsThisMonth: 45 
    },
    { 
        name: "Alan Turing Lab", 
        category: "Laboratory", 
        bookingsThisMonth: 32 
    },
    { 
        name: "Study Cabin B-12", 
        category: "Study Cabin", 
        bookingsThisMonth: 28 
    },
    { 
        name: "Conference Room Alpha", 
        category: "Conference Room", 
        bookingsThisMonth: 19 
    }
];

const facultyScheduleData = [
    {
        time: "09:00 - 11:00",
        resource: "Seminar Hall 1",
        purpose: "Data Structures Lecture"
    },
    {
        time: "14:00 - 16:00",
        resource: "Alan Turing Lab",
        purpose: "Lab Session Batch A"
    }
];

const adminStatsData = {
    totalResources: 42,
    totalUsers: 1250,
    resourceUtilization: "85%",
    totalBookings: 320
};

const defaultPendingRequestsData = [
    { 
        id: 1,
        user: "Alice Johnson (Student)", 
        resource: "Study Cabin B-12", 
        date: "July 26",
        status: "Pending"
    },
    { 
        id: 2,
        user: "Dr. Smith (Faculty)", 
        resource: "Seminar Hall 1", 
        date: "July 27",
        status: "Pending"
    },
    { 
        id: 3,
        user: "Raj Patel (Student)", 
        resource: "Conference Room Alpha", 
        date: "July 28",
        status: "Pending"
    }
];

function loadPendingRequests(){
    var stored = localStorage.getItem("cr_pending_requests");
    if (stored){
        try{ 
            return JSON.parse(stored); 
        } 
        catch(e) {}
    }
    localStorage.setItem("cr_pending_requests", JSON.stringify(defaultPendingRequestsData));
    return defaultPendingRequestsData;
}

function savePendingRequests(data){
    localStorage.setItem("cr_pending_requests", JSON.stringify(data));
}

var pendingRequestsData = loadPendingRequests();

const systemAlertsData = [
    { 
        type: "warning", 
        icon: "fa-triangle-exclamation", 
        message: "Server maintenance scheduled for Oct 30." 
    },
    { 
        type: "info", 
        icon: "fa-circle-info", 
        message: "3 new faculty accounts pending verification." 
    },
    {
        type: "error", 
        icon: "fa-wrench", 
        message: "Projector in Room 102 reported broken." 
    }
];