'use strict';

angular.module('vs-lettings').controller('lettingsDashboardPropertiesCtrl', function($scope, data, ndxModalInstance) {
  $scope.data = data;

  $scope.cancel = function() {
    ndxModalInstance.dismiss();
  };

  $scope.getAddress = function(property) {
    if (!property) return 'Address unavailable';
    if (property.override && property.override.address) return property.override.address;
    if (property.displayAddress) return property.displayAddress;
    if (property.address) return property.address;

    var address = property.Address || {};
    return [address.Number, address.Street, address.Locality, address.Town, address.Postcode]
      .filter(Boolean)
      .join(', ') || 'Address unavailable';
  };

  $scope.matchesSearch = function(property) {
    return !$scope.search ||
      $scope.getAddress(property).toLowerCase().indexOf($scope.search.toLowerCase()) !== -1;
  };
});
