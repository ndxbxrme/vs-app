'use strict';
angular.module('vs-maintenance-leads').controller('maintenance_leadsTradeCtrl', function($scope, $stateParams, $state, alert) {
    const $query = {_id:$stateParams._id && $stateParams._id==='new' ? null : $stateParams._id};
    if(!$query._id) {
        $scope.newTrade = true;
    }
    console.log('query', $query);
    $scope.originalTrade = {};
    $scope.trade = $scope.single('maintenance_leads:trades', $query, (trade) => {
        $scope.originalTrade = {
            name: trade.item.name,
            icon: trade.item.icon
        }
    });
    $scope.submit = () => {
      $scope.submitted = true;
        if (!$scope.tradeForm.$valid) {
            return;
        }
        $scope.trade.save();
        alert.log('Trade saved');
        $scope.tradeForm.$setPristine();
        $state.go('maintenance_leads_trades');
    };
    $scope.cancel = () => {
        $scope.trade.item.name = $scope.originalTrade.name;
        $scope.trade.item.icon = $scope.originalTrade.icon;
    }
});