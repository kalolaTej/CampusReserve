document.addEventListener("DOMContentLoaded", function(){
    var monthly=document.getElementById('monthlyChart');
    if (monthly){
        new Chart(monthly,{
            type: 'bar',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun','Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                datasets: [{
                    label: 'Number of Bookings',
                    data: [120, 150, 180, 130, 160, 210,20, 90, 140, 170, 200, 220],
                    backgroundColor: '#2563EB',
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
    var category=document.getElementById('categoryChart');
    if (category){
        new Chart(category,{
            type: 'doughnut',
            data: {
                labels: ['Laboratories', 'Study Cabins', 'Seminar Halls', 'Conference Rooms'],
                datasets: [{
                    data: [40, 25, 20, 15],
                    backgroundColor: [
                        '#2563EB', 
                        '#22C55E',
                        '#F59E0B',
                        '#EF4444' 
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                cutout: '60%',
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }
    var popularTbody = document.getElementById("popular-resources-body");
    if (popularTbody && typeof popularResourcesData!=='undefined') {
        popularTbody.innerHTML="";
        for (var i = 0; i < popularResourcesData.length; i++) {
            var r=popularResourcesData[i];
            var tr=document.createElement("tr");
            tr.innerHTML = `
                <td>${r.name}</td>
                <td>${r.category}</td>
                <td>${r.bookingsThisMonth}</td>
            `;
            popularTbody.appendChild(tr);
        }
    }
});
