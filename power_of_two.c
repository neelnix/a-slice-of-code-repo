#include <stdio.h>

int main(){
    int test_cases[] = {0,1,2,3,4,5,8,16,99,128,1024};
    int size = sizeof(test_cases)/sizeof(test_cases[0]);
    int n;
    for (int i = 0; i<size; i++){
        n = test_cases[i];

        if (n && !(n&(n-1))){
            printf("%d is power of 2\n",n);
        }
        else{
            printf("%d is not power of 2\n",n);
        }
    }
   
    return 0;
}