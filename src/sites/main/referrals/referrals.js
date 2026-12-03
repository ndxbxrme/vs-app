import './referrals.css';
angular.module('vs-app')
  .controller('mainReferralsCtrl', function ($scope, $http, $timeout, alert) {
    
  })
  .config(($stateProvider) => $stateProvider.state('main_referrals', {
    url: '/referrals',
    template: require('./referrals.html').default,
    controller: 'mainReferralsCtrl',
    data: { title: 'Vitalspace App - Referrals' }
  }));