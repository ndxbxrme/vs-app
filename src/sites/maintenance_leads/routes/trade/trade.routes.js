(function() {
  'use strict';
  angular.module('vs-maintenance-leads').config(function($stateProvider) {
    return $stateProvider.state('maintenance_leads_trade', {
      url: '/maintenance_leads/trade/:_id',
      template: require("./trade.html").default,
      controller: 'maintenance_leadsTradeCtrl',
      data: {
        title: 'Vitalspace Mainenance Leads - Trade',
        auth: ['maintenance_leads:superadmin', 'maintenance_leads:admin', 'maintenance_leads:agency']
      }
    });
  });

}).call(this);
