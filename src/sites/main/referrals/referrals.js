import './referrals.css';
angular.module('vs-app')
  .controller('mainReferralsCtrl', function ($scope, $http, $timeout, alert, ndxModal) {
    $scope.referralTypes = $scope.list('main:referraltypes', null, (referralTypes) => {
      console.log('rt', referralTypes);
    })
    $scope.openReferralModal = function() {
      const modalTemplate = require('./referral-modal.html').default;
      const modalInstance = ndxModal.open({
        template: modalTemplate,
        windowClass: 'large',
        controller: 'addLeadModalCtrl',
        backdrop: 'static',
        resolve: {
          data: function() {
            return { 
            };
          }
        }
      });
      modalInstance.result.then(() => {
        $scope.lead.refresh();
      });
    };
    $scope.updateReferralType = ($event, referralType) => {
      $event.preventDefault();
      $event.stopPropagation();
      const modalTemplate = `
        <div class="modal referral-modal small">
          <div class="modal-header">
            <div class="referral-modal-header">
                <i class="fa-regular {{referralType && referralType.icon ? referralType.icon : 'fa-user'}}"></i>
                <div class="referral-modal-header-text">
                    <h1>{{referralType ? 'Update' : 'Add a'}} Referral Type</h1>
                    <p>Enter the referral type details.</p>
                </div>
            </div>
            <a ng-click="cancel()" class="close-reveal-modal">&times;</a>
          </div>
          <form name="forms.myForm" ng-submit="submit()" novalidate>
            <div class="form-item">
              <label>Name</label>
              <input type="text" name="name" ng-model="referralType.name" required />
            </div>
            <div class="form-item">
              <label>Description</label>
              <input type="text" name="description" ng-model="referralType.description" required />
            </div>
            <div class="form-item">
              <label>Icon</label>
              <input type="text" name="icon" ng-model="referralType.icon" required />
            </div>
            <div class="form-item">
              <label>value</label>
              <input type="text" name="value" ng-model="referralType.value" required />
            </div>
            <div class="form-controls">
              <input type="submit" class="button submit" value="{{referralType ? 'Update' : 'Add'}}" />
              <button class="button cancel" ng-click="cancel()">Cancel</button>
          </form>
        </div>
      `;
      const modalInstance = ndxModal.open({
        template: modalTemplate,
        windowClass: 'small',
        controller: 'updateReferralTypeCtrl',
        backdrop: 'static',
        resolve: {
          data: function() {
            return { 
              referralType
            };
          }
        }
      });
      modalInstance.result.then((referralType) => {
        $scope.referralTypes.save(referralType);
      });
    }
    //$scope.openReferralModal();
  })
  .controller('addReferralModalCtrl', function ($scope, ndxModalInstance, data) {

  })
  .controller('updateReferralTypeCtrl', function ($scope, ndxModalInstance, data) {
    console.log(ndxModalInstance);
    $scope.referralType = angular.copy(data.referralType);
    $scope.forms = {};
    $scope.cancel = () => {
      ndxModalInstance.dismiss();
    }
    $scope.submit = () => {
      $scope.submitted = true;
      console.log($scope);
      if($scope.forms.myForm.$valid) {
        $scope.referralType.value = +$scope.referralType.value;
        ndxModalInstance.close($scope.referralType);
      }
    }
  })
  .config(($stateProvider) => $stateProvider.state('main_referrals', {
    url: '/referrals',
    template: require('./referrals.html').default,
    controller: 'mainReferralsCtrl',
    data: { title: 'Vitalspace App - Referrals' }
  }));