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


export { dataDona, dataDonac };