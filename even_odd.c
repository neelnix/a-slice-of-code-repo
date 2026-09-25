// we will check odd or even using bitwise operator, the operator being use is &
#include <stdio.h>

int main()
{
    int test_cases[] = {-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10};
    int size = sizeof(test_cases) / sizeof(test_cases[0]);

    for (int i = 0; i < size; i++)
    {
        if ((test_cases[i] & 1) == 1)
        {
            printf("%d is not even!\n", test_cases[i]);
        }
        else
        {
            printf("%d is even!\n", test_cases[i]);
        }
    }
}