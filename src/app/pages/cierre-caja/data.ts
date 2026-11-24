import { ChartType } from './saas.model';

/** , 'Series D'
 * , '#f1b44c'
 */
const dataDona: ChartType = {
    series: [0, 0, 0],
    chart: {
        type: 'donut',
        height: 240,
    },
    labels: ['Series A', 'Series B', 'Series C'],
    colors: ['#556ee6', '#34c38f', '#f46a6a'],
    legend: {
        show: false,
    },
    plotOptions: {
        pie: {
            donut: {
                size: '70%',
            }
        }
    }
};

const dataDonac: ChartType = {
    series: [0, 0, 0],
    chart: {
        type: 'donut',
        height: 240,
    },
    labels: ['Series A', 'Series B', 'Series C'],
    colors: ['#556ee6', '#34c38f', '#f46a6a'],
    legend: {
        show: false,
    },
    plotOptions: {
        pie: {
            donut: {
                size: '70%',
            }
        }
    }
};

const dataDonas: ChartType = {
    series: [0, 0, 0, 0, 0, 0, 0],
    chart: {
        type: 'donut',
        height: 300,
    },
    labels: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'],
    colors: ['#556ee6', '#74788d', '#34c38f', '#f46a6a', '#f1b44c' , '#50a5f1', '#343a40' ],
    legend: {
        show: false,
    },
    plotOptions: {
        pie: {
            donut: {
                size: '80%',
            }
        }
    }
};
export { dataDona, dataDonac, dataDonas };