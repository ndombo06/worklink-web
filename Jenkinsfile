pipeline {
  environment {
    imagename = "cap10/myrepository:worklink-admin-frontend"
    registryCredential = 'dockerhub-login'
    dockerImage = 'cap10/myrepository:worklink-admin-frontend'
  }
  agent any
  stages {
    stage('Cloning Git') {
      steps {
        git([url: 'https://github.com/jugaad-zw/worklink-webapp.git', branch: 'main', credentialsId: 'GH'])

      }
    }
    stage('Building image') {
      steps{
        script {
          dockerImage = docker.build imagename
        }
      }
    }
    stage('Deploy Image') {
      steps{
        script {
          docker.withRegistry( '', registryCredential ) {
             dockerImage.push('worklink-admin-frontend')

          }
        }
      }
    }
    stage('Remove Unused docker image') {
      steps{
         sh "docker rmi $imagename"

      }
    }
  }
}
