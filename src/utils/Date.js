import moment from 'moment';

export const dateToShow = (value) => (value ? moment(value).format('DD MMM YYYY') : '');
export const dateToShowOrTime = (value) => {
    if (!value) {
        return '';
    } else if (moment(value).isSame(moment(), 'day')) {
        return moment(value).format('hh:mm A');
    } else {
        return moment(value).format('DD MMM YYYY, hh:mm A');
    }
};
export const daysSince = (value) => (value ? moment().diff(moment(value), 'days') : 0);
