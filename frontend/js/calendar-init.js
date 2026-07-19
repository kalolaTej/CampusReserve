document.addEventListener('DOMContentLoaded', function() {
    var calendar=document.getElementById('calendar');

    if (calendar) {
        var today=new Date().toISOString().split('T')[0];
        var cal=new FullCalendar.Calendar(calendar,{
            initialView: 'timeGridWeek',
            headerToolbar: {
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay'
            },
            slotMinTime: '08:00:00',
            slotMaxTime: '20:00:00',
            events: [
                {
                    title: 'Alan Turing Lab - Booked',
                    start: today + 'T10:00:00',
                    end: today + 'T12:00:00',
                    backgroundColor: '#F59E0B',
                    borderColor: '#F59E0B'
                },
                {
                    title: 'Study Cabin B-12 - My Booking',
                    start: today + 'T14:00:00',
                    end: today + 'T16:00:00',
                    backgroundColor: '#2563EB',
                    borderColor: '#2563EB'
                },
                {
                    title: 'Seminar Hall 1 - Maintenance',
                    start: today + 'T08:00:00',
                    end: today + 'T18:00:00',
                    backgroundColor: '#EF4444',
                    borderColor: '#EF4444'
                }
            ]
        });
        cal.render();
    }
});
