import './referrals.css';
angular.module('vs-admin')
  .controller('mainReferralsCtrl', function ($scope, $http, $timeout, alert, ndxModal) {
    $scope.referralTypes = $scope.list('main:referraltypes');
    $scope.isAdmin = $scope.auth.checkRoles(['superadmin', 'admin']);
    $scope.totalValue = 0;
    $scope.totalCount = 0;
    $scope.page = 1;
    $scope.limit = 30;
    $scope.payableList = [];
    $scope.viewMode = 'list';
    $scope.referrals = $scope.list('main:referrals', $scope.isAdmin ? null : {where:{user:{_id:$scope.auth.getUser()._id}}}, (referrals) => {
      $scope.totalValue = 0;
      $scope.totalCount = 0;
      $scope.payableList = [];
      const userId = $scope.auth.getUser()._id;
      referrals.items.forEach(referral => {
        if(referral.user._id===userId && referral.status==='Accepted') {
          $scope.totalCount++;
          $scope.totalValue += referral.type.value;
        }
        if(referral.status==='Payable') {
          const payableItem = $scope.payableList.find(pi => pi.userId===referral.user._id);
          if(payableItem) {
            payableItem.count++;
            payableItem.value += referral.type.value;
          }
          else {
            $scope.payableList.push({
              userId: referral.user._id,
              userEmail: referral.user.local.email,
              userName: referral.user.displayName,
              count: 1,
              value: referral.type.value
            });
          }
        }
      })
    });
    $scope.payablePaid = ($event, payable) => {
      $event.preventDefault();
      $event.stopPropagation();
      $scope.referrals.items.forEach(referral => {
        if(referral.user._id===payable.userId && referral.status==='Payable') {
          referral.status = 'Paid';
          $scope.referrals.save(referral);
        }
      });
      $scope.payableList = $scope.payableList.filter(pi => pi.userId !== payable.userId);
    }
    $scope.toggleViewMode = ($event) => {
      $event.preventDefault();
      $event.stopPropagation();
      $scope.viewMode = $scope.viewMode==='list' ? 'payable' : 'list';
    }
    $scope.getStatusIcon = (referral) => {
      switch(referral.status) {
        case "Pending":
          return "fa-clock";
        case "Rejected":
          return "fa-cross rejected";
        case "Accepted":
          return "fa-check accepted";
        case "Payable":
          return "fa-wallet payable";
        case "Paid":
          return "fa-coins accepted";
      }
    }
    $scope.updateStatus = (referral) => {
      referral.statusDate = new Date().getTime();
      $scope.referrals.save(referral);
    }
    $scope.openReferralModal = function(referralType) {
      const modalTemplate = require('./referral-modal.html').default;
      const modalInstance = ndxModal.open({
        template: modalTemplate,
        windowClass: 'large',
        controller: 'addReferralModalCtrl',
        backdrop: 'static',
        resolve: {
          data: function() {
            return { 
              referralType,
              referralTypes: $scope.referralTypes,
              referrals: $scope.referrals
            };
          }
        }
      });
      modalInstance.result.then(() => {
        $scope.referrals.refresh();
      }).catch(() => {
      });
    };
    $scope.updateReferralType = ($event, referralType) => {
      const modalTemplate = require('./referral-type-modal.html').default;
      $event.preventDefault();
      $event.stopPropagation();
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
      }).catch(() => {});
    }
    $scope.deleteReferralType = ($event, referralType) => {
      $event.preventDefault();
      $event.stopPropagation();
      if(confirm("Are you sure you want to delete this referral type?")) {
        $scope.referralTypes.delete(referralType);
      }
    }
    //$scope.openReferralModal();
  })
  .controller('addReferralModalCtrl', function ($scope, ndxModalInstance, data) {
    $scope.selectedReferralType = data.referralType || {};
    $scope.referralTypes = data.referralTypes;
    $scope.referral = {};
    $scope.forms = {};
    $scope.selectReferralType = (referralType) => {
      $scope.selectedReferralType = referralType;
    }
    $scope.cancel = function() {
      ndxModalInstance.dismiss();
    };
    $scope.submit = () => {
      $scope.submitted = true;
      if($scope.forms.myForm.$valid) {
        $scope.referral.type = angular.copy($scope.selectedReferralType);
        $scope.referral.user = $scope.auth.getUser();
        $scope.referral.status = 'Pending';
        $scope.referral.date = new Date().getTime();
        data.referrals.save($scope.referral);
        ndxModalInstance.close($scope.referral);
      }
    }
  })
  .controller('updateReferralTypeCtrl', function ($scope, ndxModalInstance, data) {
    $scope.referralType = angular.copy(data.referralType || {});
    $scope.forms = {};
    $scope.cancel = () => {
      ndxModalInstance.dismiss();
    }
    $scope.submit = () => {
      $scope.submitted = true;
      if($scope.forms.myForm.$valid) {
        $scope.referralType.value = +$scope.referralType.value;
        ndxModalInstance.close($scope.referralType);
      }
    }
  })
  .config(($stateProvider) => $stateProvider.state('admin_referrals', {
    url: '/referrals',
    template: require('./referrals.html').default,
    controller: 'mainReferralsCtrl',
    data: { title: 'Vitalspace Admin - Referrals' }
  }));